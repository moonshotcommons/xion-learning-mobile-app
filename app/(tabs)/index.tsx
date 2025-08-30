import { useState, useEffect } from "react";
import { View, StyleSheet, Text, TouchableOpacity, Alert, TextInput, ScrollView, Clipboard, Linking, RefreshControl, ActivityIndicator, Dimensions } from "react-native";

const { width: screenWidth } = Dimensions.get('window');
import {
  useAbstraxionAccount,
  useAbstraxionSigningClient,
  useAbstraxionClient,
} from "@burnt-labs/abstraxion-react-native";
import type { ExecuteResult } from "@cosmjs/cosmwasm-stargate";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useThemeColor } from '@/hooks/useThemeColor';
import { Course, CourseProgress, DIFFICULTY_STYLES } from '@/types/course';
import { sampleCourses } from '@/data/sampleCourses';
import { XionCustomBanner } from '@/components/XionCustomBanner';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { GradientCard } from '@/components/GradientCard';
import { AnimatedProgressBar } from '@/components/AnimatedProgressBar';
import { HackQuestBadge } from '@/components/HackQuestBadge';

type RootStackParamList = {
  index: { refresh?: number };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'index'>;

if (!process.env.EXPO_PUBLIC_DOCUSTORE_CONTRACT_ADDRESS) {
  throw new Error("EXPO_PUBLIC_DOCUSTORE_CONTRACT_ADDRESS is not set in your environment file");
}

type ExecuteResultOrUndefined = ExecuteResult | undefined;
type QueryResult = {
  users?: string[];
  value?: string;
  map?: Array<[string, string]>;
};


// Add retry utility function
const sleep = (ms: number): Promise<void> => new Promise((resolve: () => void) => setTimeout(resolve, ms));

const retryOperation = async <T,>(
  operation: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> => {
  let lastError: Error | null = null;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      console.log(`Attempt ${i + 1} failed:`, error);
      if (i < maxRetries - 1) {
        await sleep(delay * Math.pow(2, i)); // Exponential backoff
      }
    }
  }
  
  throw lastError;
};

export default function Index() {
  // Theme color hooks - all at top level
  const backgroundColor = useThemeColor({}, 'background');
  const cardColor = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');
  const inputColor = useThemeColor({}, 'input');
  const inputTextColor = useThemeColor({}, 'inputText');
  const placeholderColor = useThemeColor({}, 'placeholder');
  const buttonColor = useThemeColor({}, 'button');
  const buttonTextColor = useThemeColor({}, 'buttonText');
  const disabledColor = useThemeColor({}, 'disabled');
  const errorColor = useThemeColor({}, 'error');
  const tintColor = useThemeColor({}, 'tint');

  // Abstraxion hooks - always call them unconditionally
  const abstraxionAccount = useAbstraxionAccount();
  const abstraxionSigningClient = useAbstraxionSigningClient();
  const abstraxionClient = useAbstraxionClient();
  const navigation = useNavigation<NavigationProp>();

  // Destructure with fallbacks to ensure stable references
  const { data: account, logout, login, isConnected, isConnecting } = abstraxionAccount || {};
  const { client } = abstraxionSigningClient || {};
  const { client: queryClient } = abstraxionClient || {};

  // State variables
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<{ type: 'complete' | 'delete', id: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [summary, setSummary] = useState<CourseProgress>({ total: 0, completed: 0, inProgress: 0, notStarted: 0 });
  const [selectedCourse, setSelectedCourse] = useState<typeof sampleCourses[0] | null>(null);

  const copyToClipboard = async (text: string) => {
    try {
      await Clipboard.setString(text);
      Alert.alert("Success", "Address copied to clipboard!");
    } catch (error) {
      Alert.alert("Error", "Failed to copy address");
    }
  };

  // Fetch courses
  const fetchCourses = async () => {
    if (!queryClient || !account) {
      console.log("Cannot fetch courses - missing queryClient or account:", { 
        hasQueryClient: !!queryClient, 
        hasAccount: !!account,
        accountAddress: account?.bech32Address 
      });
      return;
    }
    
    const contractAddress = process.env.EXPO_PUBLIC_DOCUSTORE_CONTRACT_ADDRESS as string;
    console.log("Fetching courses with contract address:", contractAddress);
    
    try {
      console.log("Querying contract with params:", {
        owner: account.bech32Address,
        collection: "courses"
      });
      
      const response = await queryClient.queryContractSmart(contractAddress, {
        UserDocuments: {
          owner: account.bech32Address,
          collection: "courses"
        }
      });
      
      console.log("Raw response from contract:", response);
      
      if (response?.documents) {
        console.log("Documents found:", response.documents);
        const coursesList = response.documents.map(([id, doc]: [string, any]) => {
          const data = typeof doc.data === 'string' ? JSON.parse(doc.data) : doc.data;
          console.log("Processing course:", { id, data });
          return {
            id,
            title: data.title,
            difficulty: data.difficulty,
            duration: data.duration,
            category: data.category,
            description: data.description,
            completed: data.completed,
            progress: data.progress || 0,
            started_at: data.started_at,
            completed_at: data.completed_at,
            created_at: data.created_at
          } as Course;
        });

        // Sort courses by creation date in descending order (newest first)
        const sortedCourses = coursesList.sort((a: Course, b: Course) => {
          const dateA = new Date(a.created_at).getTime();
          const dateB = new Date(b.created_at).getTime();
          return dateB - dateA;
        });
        
        console.log("Final sorted courses:", sortedCourses);
        setCourses(sortedCourses);
        
        // Update summary
        const completed = sortedCourses.filter((c: Course) => c.completed).length;
        const inProgress = sortedCourses.filter((c: Course) => c.progress > 0 && !c.completed).length;
        setSummary({
          total: sortedCourses.length,
          completed,
          inProgress,
          notStarted: sortedCourses.length - completed - inProgress
        });
      } else {
        console.log("No documents found in response");
        setCourses([]);
        setSummary({ total: 0, completed: 0, inProgress: 0, notStarted: 0 });
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      setCourses([]);
      setSummary({ total: 0, completed: 0, inProgress: 0, notStarted: 0 });
    }
  };

  // Toggle course completion
  const toggleCourse = async (course: Course) => {
    if (!client || !account) return;
    
    const contractAddress = process.env.EXPO_PUBLIC_DOCUSTORE_CONTRACT_ADDRESS as string;
    
    setLoadingAction({ type: 'complete', id: course.id });
    try {
      const updatedCourse = {
        ...course,
        completed: !course.completed,
        progress: !course.completed ? 100 : course.progress,
        completed_at: !course.completed ? new Date().toISOString() : undefined
      };

      await client.execute(
        account.bech32Address,
        contractAddress,
        {
          Update: {
            collection: "courses",
            document: course.id,
            data: JSON.stringify(updatedCourse)
          }
        },
        "auto"
      );
      
      // Update local state
      setCourses(courses.map(c => c.id === course.id ? updatedCourse : c));
      // Update summary
      const completed = courses.filter(c => c.id === course.id ? updatedCourse.completed : c.completed).length;
      const inProgress = courses.filter(c => {
        const courseData = c.id === course.id ? updatedCourse : c;
        return courseData.progress > 0 && !courseData.completed;
      }).length;
      setSummary({
        total: courses.length,
        completed,
        inProgress,
        notStarted: courses.length - completed - inProgress
      });
    } catch (error) {
      console.error("Error toggling course:", error);
      Alert.alert("Error", "Failed to update course. Please try again.");
    } finally {
      setLoadingAction(null);
    }
  };

  // Delete course
  const deleteCourse = async (courseId: string) => {
    if (!client || !account) return;
    
    const contractAddress = process.env.EXPO_PUBLIC_DOCUSTORE_CONTRACT_ADDRESS as string;
    
    setLoadingAction({ type: 'delete', id: courseId });
    try {
      await client.execute(
        account.bech32Address,
        contractAddress,
        {
          Delete: {
            collection: "courses",
            document: courseId
          }
        },
        "auto"
      );
      
      // Update local state
      setCourses(courses.filter(c => c.id !== courseId));
      // Update summary
      const remaining = courses.filter(c => c.id !== courseId);
      const completed = remaining.filter(c => c.completed).length;
      const inProgress = remaining.filter(c => c.progress > 0 && !c.completed).length;
      setSummary({
        total: remaining.length,
        completed,
        inProgress,
        notStarted: remaining.length - completed - inProgress
      });
    } catch (error) {
      console.error("Error deleting course:", error);
      Alert.alert("Error", "Failed to delete course. Please try again.");
    } finally {
      setLoadingAction(null);
    }
  };

  // Effect to fetch courses when account changes or refresh parameter changes
  useEffect(() => {
    console.log("Fetching courses - account changed, refresh triggered, or component mounted");
    if (account?.bech32Address) {
      fetchCourses();
    }
  }, [account?.bech32Address, navigation.getState().routes.find(r => r.name === 'index')?.params?.refresh]);

  // Pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCourses();
    setRefreshing(false);
  };

  // Add course to learning path
  const addCourse = async () => {
    if (!client || !account || !selectedCourse || !queryClient) return;
    
    const contractAddress = process.env.EXPO_PUBLIC_DOCUSTORE_CONTRACT_ADDRESS as string;
    const courseId = Date.now().toString();
    const course: Course = {
      id: courseId,
      title: selectedCourse.title,
      difficulty: selectedCourse.difficulty as Course['difficulty'],
      duration: selectedCourse.duration,
      category: selectedCourse.category,
      description: selectedCourse.description,
      completed: false,
      progress: 0,
      created_at: new Date().toISOString()
    };
    
    setLoading(true);
    try {
      await client.execute(
        account.bech32Address,
        contractAddress,
        {
          Set: {
            collection: "courses",
            document: courseId,
            data: JSON.stringify(course)
          }
        },
        "auto"
      );
      
      // Wait for confirmation
      let retries = 0;
      const maxRetries = 10;
      const delay = 2000;
      
      while (retries < maxRetries) {
        try {
          const response = await queryClient.queryContractSmart(contractAddress, {
            UserDocuments: {
              owner: account.bech32Address,
              collection: "courses"
            }
          });
          
          if (response?.documents) {
            const found = response.documents.some(([id]: [string, any]) => id === courseId);
            if (found) {
              break;
            }
          }
        } catch (error) {
          console.log(`Attempt ${retries + 1} failed:`, error);
        }
        
        retries++;
        if (retries < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
      
      setSelectedCourse(null);
      // Always fetch the latest courses after adding
      await fetchCourses();
    } catch (error) {
      console.error("Error adding course:", error);
      Alert.alert("Error", "Failed to add course. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.bannerContainer}>
          <XionCustomBanner width={screenWidth} height={160} />
        </View>
        <ThemedText type="title" style={styles.title}>XION Learning Journey</ThemedText>

      {!isConnected ? (
        <View style={styles.connectButtonContainer}>
          <TouchableOpacity
            onPress={login}
            style={[
              styles.menuButton,
              styles.fullWidthButton,
              isConnecting && styles.disabledButton,
              { backgroundColor: buttonColor }
            ]}
            disabled={isConnecting}
          >
            <ThemedText style={[styles.buttonText, { color: buttonTextColor }]}>
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </ThemedText>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.mainContainer}>
          {/* Summary Section */}
          <GradientCard gradient={true} style={styles.summaryCard}>
            <View style={styles.summaryContainer}>
              <View style={styles.statItem}>
                <ThemedText type="title" style={[styles.statNumber, { color: '#fff' }]}>{summary.total}</ThemedText>
                <ThemedText style={[styles.statLabel, { color: 'rgba(255,255,255,0.9)' }]}>Total</ThemedText>
              </View>
              <View style={styles.statItem}>
                <ThemedText type="title" style={[styles.statNumber, { color: '#fff' }]}>{summary.completed}</ThemedText>
                <ThemedText style={[styles.statLabel, { color: 'rgba(255,255,255,0.9)' }]}>Done</ThemedText>
              </View>
              <View style={styles.statItem}>
                <ThemedText type="title" style={[styles.statNumber, { color: '#fff' }]}>{summary.inProgress}</ThemedText>
                <ThemedText style={[styles.statLabel, { color: 'rgba(255,255,255,0.9)' }]}>Learning</ThemedText>
              </View>
              <View style={styles.statItem}>
                <ThemedText type="title" style={[styles.statNumber, { color: '#fff' }]}>{summary.notStarted}</ThemedText>
                <ThemedText style={[styles.statLabel, { color: 'rgba(255,255,255,0.9)' }]}>Pending</ThemedText>
              </View>
            </View>
          </GradientCard>

          {/* Add Course Form */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Add Course to Learning Path</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.courseSelector}>
              {sampleCourses.map((course, index) => {
                const isSelected = selectedCourse?.title === course.title;
                const difficultyStyle = DIFFICULTY_STYLES[course.difficulty as keyof typeof DIFFICULTY_STYLES];
                return (
                  <GradientCard
                    key={index}
                    gradient={isSelected}
                    style={[
                      styles.courseCard,
                      !isSelected && { borderWidth: 1, borderColor: borderColor }
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() => setSelectedCourse(course)}
                      style={styles.courseCardContent}
                    >
                    <ThemedText style={[
                      styles.courseTitle,
                      { color: isSelected ? '#fff' : inputTextColor }
                    ]}>
                      {course.title}
                    </ThemedText>
                    <View style={styles.courseInfo}>
                      <ThemedText style={[
                        styles.courseDifficulty,
                        { color: isSelected ? '#fff' : difficultyStyle.color }
                      ]}>
                        {difficultyStyle.emoji} {course.difficulty}
                      </ThemedText>
                      <ThemedText style={[
                        styles.courseDuration,
                        { color: isSelected ? '#fff' : placeholderColor }
                      ]}>
                        {course.duration}
                      </ThemedText>
                    </View>
                    <ThemedText style={[
                      styles.courseCategory,
                      { color: isSelected ? '#fff' : placeholderColor }
                    ]}>
                      {course.category}
                    </ThemedText>
                    </TouchableOpacity>
                  </GradientCard>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              onPress={addCourse}
              style={[
                styles.menuButton,
                styles.fullWidthButton,
                (!selectedCourse || loading || !!loadingAction) && styles.disabledButton,
                { backgroundColor: buttonColor }
              ]}
              disabled={!selectedCourse || loading || !!loadingAction}
            >
              <ThemedText style={[styles.buttonText, { color: buttonTextColor }]}>
                {loading ? "Adding..." : "Add to Learning Path"}
              </ThemedText>
            </TouchableOpacity>
          </View>

          {/* Course List */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>My Learning Progress</ThemedText>
            {courses.length === 0 ? (
              <ThemedText style={styles.emptyText}>No courses in your learning path yet. Add one above!</ThemedText>
            ) : (
              courses.map((course) => {
                const difficultyStyle = DIFFICULTY_STYLES[course.difficulty];
                const isLoading = loadingAction?.id === course.id;
                return (
                  <View 
                    key={course.id} 
                    style={[
                      styles.courseItem, 
                      { 
                        backgroundColor: cardColor,
                        borderWidth: 1,
                        borderColor: borderColor
                      }
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.courseContent}
                      onPress={() => toggleCourse(course)}
                      disabled={!!loadingAction}
                    >
                      <View style={[
                        styles.checkbox,
                        { borderColor: borderColor },
                        course.completed && styles.checkboxChecked
                      ]}>
                        {course.completed && (
                          <IconSymbol name="checkmark" size={16} color="#fff" />
                        )}
                      </View>
                      <View style={styles.courseDetails}>
                        <ThemedText
                          style={[
                            styles.courseTitle,
                            course.completed && styles.courseTextCompleted
                          ]}
                        >
                          {course.title}
                        </ThemedText>
                        <View style={styles.courseMetadata}>
                          <ThemedText style={[
                            styles.courseDifficulty,
                            { color: difficultyStyle.color }
                          ]}>
                            {difficultyStyle.emoji} {course.difficulty}
                          </ThemedText>
                          <ThemedText style={styles.courseDuration}>
                            📅 {course.duration}
                          </ThemedText>
                          <ThemedText style={styles.courseCategory}>
                            📚 {course.category}
                          </ThemedText>
                        </View>
                        {course.progress > 0 && !course.completed && (
                          <View style={styles.progressContainer}>
                            <AnimatedProgressBar 
                              progress={course.progress} 
                              height={8}
                              gradient={true}
                              showPercentage={true}
                            />
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => deleteCourse(course.id)}
                      style={styles.deleteButton}
                      disabled={!!loadingAction}
                    >
                      <IconSymbol name="trash.fill" size={24} color={errorColor} />
                    </TouchableOpacity>
                    {isLoading && (
                      <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="small" color={tintColor} />
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        </View>
      )}
      
      {/* HackQuest Brand Badge */}
      <HackQuestBadge />
      </ScrollView>
      
      {/* Enhanced Loading Animation */}
      <LoadingAnimation 
        visible={!!(loadingAction || loading)}
        message={loading ? 'Adding Course...' : loadingAction?.type === 'complete' ? 'Updating Progress...' : 'Removing Course...'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 100,
  },
  bannerContainer: {
    marginHorizontal: -20, // 突破容器的padding限制
    marginBottom: 20,
  },
  title: {
    marginBottom: 20,
    textAlign: "center",
  },
  mainContainer: {
    flex: 1,
    gap: 20,
  },
  section: {
    padding: 15,
    gap: 10,
  },
  summaryCard: {
    margin: 0,
    marginHorizontal: 15,
    marginBottom: 10,
  },
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 0,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: 4,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 4,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  courseSelector: {
    marginBottom: 15,
  },
  courseCard: {
    width: 280,
    padding: 0,
    marginRight: 10,
    margin: 4,
  },
  courseCardContent: {
    padding: 15,
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  courseInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  courseDifficulty: {
    fontSize: 14,
    fontWeight: '500',
  },
  courseDuration: {
    fontSize: 14,
  },
  courseCategory: {
    fontSize: 12,
    marginTop: 5,
  },
  courseItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    position: 'relative',
  },
  courseContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
  },
  courseDetails: {
    flex: 1,
    marginLeft: 15,
  },
  courseMetadata: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
    marginBottom: 8,
    gap: 10,
  },
  progressContainer: {
    marginTop: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
  },
  courseTextCompleted: {
    textDecorationLine: "line-through",
    opacity: 0.6,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 10,
  },
  connectButtonContainer: {
    width: '100%',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  menuButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  fullWidthButton: {
    width: '100%',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  disabledButton: {
    opacity: 0.5,
  },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
    opacity: 0.6,
    marginTop: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
});
