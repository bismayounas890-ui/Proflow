import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
  StatusBar,
} from 'react-native';
import {
  FolderKanban,
  TrendingUp,
  User,
  Plus,
  Search,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Edit3,
  Globe,
} from 'lucide-react-native';
import { COLORS } from './src/theme/colors';
import { INITIAL_PROJECTS, INITIAL_TASKS, INITIAL_USER } from './src/data/mockData';

const API_BASE_URL = 'http://192.168.100.45:5000';

const ONBOARDING_SLIDES = [
  {
    id: 'ob1',
    title: 'Manage Your Projects Easily',
    subtitle: 'Organize client projects, milestones, and deliverables in one clean workspace.',
    cta: 'Next',
  },
  {
    id: 'ob2',
    title: 'Stay on Track with Deadlines',
    subtitle: 'Never miss a client deadline with clear priorities and daily task focus.',
    cta: 'Next',
  },
  {
    id: 'ob3',
    title: 'Track Progress & Grow',
    subtitle: 'Monitor completion rates, project health, and weekly momentum at a glance.',
    cta: 'Get Started',
  },
];

const COUNTRIES = ['Pakistan', 'United Arab Emirates', 'United Kingdom', 'United States'];

export default function App() {
  const [flowScreen, setFlowScreen] = useState('onboarding');
  const [obIndex, setObIndex] = useState(0);

  const [userProfile, setUserProfile] = useState(INITIAL_USER);
  const [authEmail, setAuthEmail] = useState(INITIAL_USER.email);
  const [authPassword, setAuthPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [signupName, setSignupName] = useState('');
  const [signupTitle, setSignupTitle] = useState('Freelance Designer');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [authError, setAuthError] = useState('');

  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [editName, setEditName] = useState(INITIAL_USER.name);
  const [editTitle, setEditTitle] = useState(INITIAL_USER.title);
  const [editEmail, setEditEmail] = useState(INITIAL_USER.email);
  const [editCountry, setEditCountry] = useState(INITIAL_USER.country);

  const [activeTab, setActiveTab] = useState('Home');
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [apiConnected, setApiConnected] = useState(false);

  const [selectedProjectDetail, setSelectedProjectDetail] = useState(null);
  const [detailSubTab, setDetailSubTab] = useState('Tasks');

  const [projectModalVisible, setProjectModalVisible] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [clientName, setClientName] = useState('');
  const [deadline, setDeadline] = useState('');
  const [budget, setBudget] = useState('');
  const [description, setDescription] = useState('');

  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [selectedProject, setSelectedProject] = useState('Website Redesign');
  const [priority, setPriority] = useState('High');

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/bootstrap`);
        if (!res.ok) return;
        const data = await res.json();
        if (!isMounted) return;
        if (data.user) {
          setUserProfile(data.user);
          setAuthEmail(data.user.email || INITIAL_USER.email);
        }
        if (Array.isArray(data.projects) && data.projects.length > 0) {
          setProjects(data.projects);
        }
        if (Array.isArray(data.tasks) && data.tasks.length > 0) {
          setTasks(data.tasks);
        }
        setApiConnected(true);
      } catch (_err) {
        if (isMounted) setApiConnected(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleOnboardingNext = () => {
    if (obIndex < ONBOARDING_SLIDES.length - 1) {
      setObIndex((prev) => prev + 1);
    } else {
      setAuthError('');
      setFlowScreen('login');
    }
  };

  const handleLogin = () => {
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError('Please enter both email and password.');
      return;
    }
    const cleanEmail = authEmail.trim();
    const derivedName = cleanEmail.split('@')[0] || INITIAL_USER.username;
    setUserProfile((prev) => ({
      ...prev,
      email: cleanEmail,
      username:
        cleanEmail.toLowerCase() === INITIAL_USER.email.toLowerCase()
          ? INITIAL_USER.username
          : derivedName.charAt(0).toUpperCase() + derivedName.slice(1),
    }));
    setAuthError('');
    setFlowScreen('main');
  };

  const handleSignup = () => {
    if (!signupName.trim() || !signupEmail.trim() || !signupPassword.trim()) {
      setAuthError('Please fill in your name, email, and password.');
      return;
    }
    const firstWord = signupName.trim().split(' ')[0];
    setUserProfile((prev) => ({
      ...prev,
      name: signupName.trim(),
      username: firstWord,
      title: signupTitle.trim() || 'Freelancer',
      email: signupEmail.trim(),
    }));
    setAuthEmail(signupEmail.trim());
    setAuthError('');
    setFlowScreen('verify');
  };

  const handleVerifyOtp = () => {
    if (otpCode.trim().length < 4) {
      setAuthError('Enter a 4-digit verification code (e.g. 1234).');
      return;
    }
    setAuthError('');
    setFlowScreen('main');
  };

  const handleSendReset = () => {
    if (!resetEmail.trim()) {
      setAuthError('Please enter your account email.');
      return;
    }
    setAuthError('');
    setResetSent(true);
  };

  const openProfileEditor = () => {
    setEditName(userProfile.name);
    setEditTitle(userProfile.title);
    setEditEmail(userProfile.email);
    setEditCountry(userProfile.country || 'Pakistan');
    setProfileModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim() || !editEmail.trim()) return;
    const cleanName = editName.trim();
    const firstWord = cleanName.split(' ')[0];
    const updatedUser = {
      ...userProfile,
      name: cleanName,
      username: firstWord,
      title: editTitle.trim() || userProfile.title,
      email: editEmail.trim(),
      country: editCountry,
    };
    setUserProfile(updatedUser);
    setProfileModalVisible(false);

    try {
      await fetch(`${API_BASE_URL}/api/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser),
      });
      setApiConnected(true);
    } catch (_err) {
      // Keep local state if offline
    }
  };

  const toggleTask = async (id) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, done: !item.done, badge: !item.done ? 'Done' : item.priority }
          : item
      )
    );

    try {
      await fetch(`${API_BASE_URL}/api/tasks/${id}/toggle`, {
        method: 'PATCH',
      });
      setApiConnected(true);
    } catch (_err) {
      // Keep local state if offline
    }
  };

  const handleCreateProject = async () => {
    if (!projectName.trim() || !clientName.trim()) return;
    const newProj = {
      id: Date.now().toString(),
      name: projectName.trim(),
      client: clientName.trim(),
      dueDate: deadline.trim() ? `Due ${deadline.trim()}` : 'Due 30 Nov 2026',
      budget: budget.trim()
        ? budget.trim().startsWith('$')
          ? budget.trim()
          : `$${budget.trim()}`
        : '$800',
      status: 'Active',
      progress: 0,
      tasksCompleted: 0,
      tasksTotal: 5,
      description: description.trim() || 'Client deliverable tracked in ProFlow.',
    };
    setProjects((prev) => [newProj, ...prev]);
    setProjectName('');
    setClientName('');
    setDeadline('');
    setBudget('');
    setDescription('');
    setProjectModalVisible(false);
    setActiveTab('Projects');

    try {
      await fetch(`${API_BASE_URL}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProj),
      });
      setApiConnected(true);
    } catch (_err) {
      // Keep local state if offline
    }
  };

  const handleSaveTask = async () => {
    if (!taskTitle.trim()) return;
    const newTask = {
      id: Date.now().toString(),
      title: taskTitle.trim(),
      project: selectedProject,
      timeLabel: 'Today · 4:00 PM',
      badge: priority,
      priority,
      done: false,
    };
    setTasks((prev) => [newTask, ...prev]);
    setTaskTitle('');
    setTaskModalVisible(false);

    try {
      await fetch(`${API_BASE_URL}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask),
      });
      setApiConnected(true);
    } catch (_err) {
      // Keep local state if offline
    }
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesStatus = filterStatus === 'All' || p.status === filterStatus;
      const matchesQuery =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.client.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesQuery;
    });
  }, [projects, filterStatus, searchQuery]);

  const activeCount = projects.filter((p) => p.status === 'Active').length;
  const completedCount = projects.filter((p) => p.status === 'Completed').length;

  if (flowScreen === 'onboarding') {
    const slide = ONBOARDING_SLIDES[obIndex];
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.creamBg} />
        <View style={styles.obContainer}>
          <View style={styles.obTopBar}>
            <Text style={styles.brandBadge}>ProFlow</Text>
            <TouchableOpacity
              onPress={() => {
                setAuthError('');
                setFlowScreen('login');
              }}
            >
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.obHeroCard}>
            <View style={styles.obIconCircle}>
              <FolderKanban color={COLORS.primaryGreen} size={36} />
            </View>
            <Text style={styles.obStepTag}>
              0{obIndex + 1} / 0{ONBOARDING_SLIDES.length}
            </Text>
            <Text style={styles.obTitle}>{slide.title}</Text>
            <Text style={styles.obSubtitle}>{slide.subtitle}</Text>
          </View>

          <View>
            <View style={styles.dotsRow}>
              {ONBOARDING_SLIDES.map((s, idx) => (
                <View
                  key={s.id}
                  style={[styles.dot, idx === obIndex && styles.dotActive]}
                />
              ))}
            </View>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleOnboardingNext}>
              <View style={styles.btnRow}>
                <Text style={styles.primaryBtnText}>{slide.cta}</Text>
                <ArrowRight color="#FFFFFF" size={18} />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (flowScreen === 'login') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.creamBg} />
        <ScrollView contentContainerStyle={styles.authBody}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              setAuthError('');
              setFlowScreen('onboarding');
            }}
          >
            <ArrowLeft color={COLORS.textDark} size={20} />
            <Text style={styles.backText}>Onboarding</Text>
          </TouchableOpacity>

          <Text style={styles.brandBadge}>ProFlow</Text>
          <Text style={styles.authTitle}>Welcome Back</Text>
          <Text style={styles.authSubtitle}>
            Sign in to manage your freelance projects and deadlines.
          </Text>

          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            value={authEmail}
            onChangeText={setAuthEmail}
          />

          <Text style={styles.fieldLabel}>Password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter password"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry={!showPassword}
              value={authPassword}
              onChangeText={setAuthPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
              {showPassword ? (
                <EyeOff color={COLORS.textMuted} size={20} />
              ) : (
                <Eye color={COLORS.textMuted} size={20} />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.forgotAlign}
            onPress={() => {
              setAuthError('');
              setResetSent(false);
              setResetEmail(authEmail);
              setFlowScreen('forgot');
            }}
          >
            <Text style={styles.linkText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
            <Text style={styles.primaryBtnText}>Sign In</Text>
          </TouchableOpacity>

          <View style={styles.switchAuthRow}>
            <Text style={styles.projectMeta}>New to ProFlow? </Text>
            <TouchableOpacity
              onPress={() => {
                setAuthError('');
                setFlowScreen('signup');
              }}
            >
              <Text style={styles.linkText}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (flowScreen === 'signup') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.creamBg} />
        <ScrollView contentContainerStyle={styles.authBody}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              setAuthError('');
              setFlowScreen('login');
            }}
          >
            <ArrowLeft color={COLORS.textDark} size={20} />
            <Text style={styles.backText}>Back to Login</Text>
          </TouchableOpacity>

          <Text style={styles.authTitle}>Create Account</Text>
          <Text style={styles.authSubtitle}>
            Set up your freelancer profile to start tracking work.
          </Text>

          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <Text style={styles.fieldLabel}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Bisma Younas"
            placeholderTextColor={COLORS.textMuted}
            value={signupName}
            onChangeText={setSignupName}
          />

          <Text style={styles.fieldLabel}>Role / Title</Text>
          <TextInput
            style={styles.input}
            placeholder="UI/UX Designer"
            placeholderTextColor={COLORS.textMuted}
            value={signupTitle}
            onChangeText={setSignupTitle}
          />

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="bisma@example.com"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            value={signupEmail}
            onChangeText={setSignupEmail}
          />

          <Text style={styles.fieldLabel}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Create a password"
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry
            value={signupPassword}
            onChangeText={setSignupPassword}
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSignup}>
            <Text style={styles.primaryBtnText}>Continue & Verify</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (flowScreen === 'verify') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.creamBg} />
        <View style={styles.authBody}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              setAuthError('');
              setFlowScreen('signup');
            }}
          >
            <ArrowLeft color={COLORS.textDark} size={20} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <Text style={styles.authTitle}>Verify Code</Text>
          <Text style={styles.authSubtitle}>
            Enter the 4-digit verification code sent to {userProfile.email}.
          </Text>

          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <TextInput
            style={[styles.input, styles.otpInput]}
            placeholder="1 2 3 4"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="number-pad"
            maxLength={6}
            value={otpCode}
            onChangeText={setOtpCode}
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={handleVerifyOtp}>
            <Text style={styles.primaryBtnText}>Verify & Enter ProFlow</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (flowScreen === 'forgot') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.creamBg} />
        <View style={styles.authBody}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              setAuthError('');
              setFlowScreen('login');
            }}
          >
            <ArrowLeft color={COLORS.textDark} size={20} />
            <Text style={styles.backText}>Back to Login</Text>
          </TouchableOpacity>

          <Text style={styles.authTitle}>Forgot Password</Text>
          <Text style={styles.authSubtitle}>
            Enter your email and we will send password reset instructions.
          </Text>

          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            value={resetEmail}
            onChangeText={setResetEmail}
          />

          {resetSent ? (
            <View style={styles.infoBanner}>
              <Text style={styles.infoBannerText}>
                Reset instructions prepared for {resetEmail}. You can now sign in with your password.
              </Text>
            </View>
          ) : null}

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSendReset}>
            <Text style={styles.primaryBtnText}>Send Reset Link</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.creamBg} />

      {activeTab === 'Home' && (
        <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.greeting}>Hi, {userProfile.username}</Text>
              <Text style={styles.subGreeting}>
                {apiConnected ? 'Connected to ProFlow API' : 'Big projects start with small steps.'}
              </Text>
            </View>
            <TouchableOpacity style={styles.fabMini} onPress={() => setTaskModalVisible(true)}>
              <Plus color="#FFFFFF" size={20} />
            </TouchableOpacity>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Active Projects</Text>
              <Text style={styles.statValue}>{activeCount}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Completed</Text>
              <Text style={styles.statValue}>{completedCount}</Text>
            </View>
          </View>

          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Today's Tasks</Text>
            <TouchableOpacity onPress={() => setTaskModalVisible(true)}>
              <Text style={styles.linkText}>+ Add Task</Text>
            </TouchableOpacity>
          </View>

          {tasks.map((item) => (
            <TouchableOpacity key={item.id} style={styles.taskCard} onPress={() => toggleTask(item.id)}>
              <View style={[styles.checkbox, item.done && styles.checkboxChecked]}>
                {item.done && <Check color="#FFFFFF" size={14} />}
              </View>
              <View style={styles.taskTextWrap}>
                <Text style={[styles.taskTitle, item.done && styles.taskDone]}>{item.title}</Text>
                <Text style={styles.taskMeta}>
                  {item.project} · {item.timeLabel}
                </Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.badge}</Text>
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.progressBanner}>
            <View style={styles.progressTop}>
              <Text style={styles.progressTitle}>Weekly Progress</Text>
              <Text style={styles.progressPercent}>72%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: '72%' }]} />
            </View>
            <Text style={styles.progressNote}>You're making steady progress. Keep moving!</Text>
          </View>
        </ScrollView>
      )}

      {activeTab === 'Projects' && (
        <View style={styles.scrollBody}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.screenHeading}>Projects</Text>
            <TouchableOpacity style={styles.primaryBtnSmall} onPress={() => setProjectModalVisible(true)}>
              <Text style={styles.primaryBtnSmallText}>+ New Project</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchBox}>
            <Search color={COLORS.textMuted} size={18} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search projects..."
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <View style={styles.filterRow}>
            {['All', 'Active', 'Completed'].map((tab) => {
              const selected = filterStatus === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  style={[styles.filterChip, selected && styles.filterChipActive]}
                  onPress={() => setFilterStatus(tab)}
                >
                  <Text style={[styles.filterText, selected && styles.filterTextActive]}>{tab}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <FlatList
            data={filteredProjects}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.projectCard}
                onPress={() => {
                  setSelectedProjectDetail(item);
                  setDetailSubTab('Tasks');
                }}
              >
                <View style={styles.projectTop}>
                  <View>
                    <Text style={styles.projectTitle}>{item.name}</Text>
                    <Text style={styles.projectClient}>{item.client}</Text>
                  </View>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusPillText}>{item.status}</Text>
                  </View>
                </View>

                <View style={styles.projectMetaRow}>
                  <Text style={styles.projectMeta}>{item.dueDate}</Text>
                  <Text style={styles.projectMeta}>{item.budget}</Text>
                </View>

                <View style={styles.miniBarWrap}>
                  <View style={styles.miniBarTrack}>
                    <View style={[styles.miniBarFill, { width: `${item.progress}%` }]} />
                  </View>
                  <Text style={styles.projectPercent}>{item.progress}%</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {activeTab === 'Progress' && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <Text style={styles.screenHeading}>Progress</Text>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Overall Progress</Text>
            <Text style={styles.statValue}>75%</Text>
            <Text style={styles.projectMeta}>12 of 16 tasks completed</Text>
          </View>
          {projects.map((p) => (
            <View key={p.id} style={styles.projectCard}>
              <View style={styles.projectTop}>
                <Text style={styles.projectTitle}>{p.name}</Text>
                <Text style={styles.projectPercent}>{p.progress}%</Text>
              </View>
              <Text style={styles.projectMeta}>
                {p.tasksCompleted} of {p.tasksTotal} tasks completed
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      {activeTab === 'Profile' && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.screenHeading}>Profile</Text>
            <TouchableOpacity style={styles.primaryBtnSmall} onPress={openProfileEditor}>
              <View style={styles.btnRow}>
                <Edit3 color="#FFFFFF" size={14} />
                <Text style={styles.primaryBtnSmallText}>Edit Profile</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.projectTitle}>{userProfile.name}</Text>
            <Text style={styles.projectClient}>{userProfile.title}</Text>
            <Text style={styles.projectMeta}>{userProfile.email}</Text>
            <Text style={styles.projectMeta}>Country: {userProfile.country}</Text>
          </View>

          <TouchableOpacity style={styles.secondaryBtn} onPress={openProfileEditor}>
            <View style={styles.btnRow}>
              <Globe color={COLORS.primaryGreen} size={16} />
              <Text style={styles.secondaryBtnText}>Settings & Country ({userProfile.country})</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => {
              setObIndex(0);
              setFlowScreen('onboarding');
            }}
          >
            <Text style={styles.secondaryBtnText}>Replay Onboarding</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => {
              setAuthError('');
              setFlowScreen('login');
            }}
          >
            <Text style={styles.logoutBtnText}>Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('Home')}>
          <Text style={[styles.navLabel, activeTab === 'Home' && styles.navLabelActive]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('Projects')}>
          <FolderKanban
            size={20}
            color={activeTab === 'Projects' ? COLORS.primaryGreen : COLORS.textMuted}
          />
          <Text style={[styles.navLabel, activeTab === 'Projects' && styles.navLabelActive]}>
            Projects
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('Progress')}>
          <TrendingUp
            size={20}
            color={activeTab === 'Progress' ? COLORS.primaryGreen : COLORS.textMuted}
          />
          <Text style={[styles.navLabel, activeTab === 'Progress' && styles.navLabelActive]}>
            Progress
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('Profile')}>
          <User
            size={20}
            color={activeTab === 'Profile' ? COLORS.primaryGreen : COLORS.textMuted}
          />
          <Text style={[styles.navLabel, activeTab === 'Profile' && styles.navLabelActive]}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={!!selectedProjectDetail}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedProjectDetail(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>{selectedProjectDetail?.name}</Text>
                <Text style={styles.projectClient}>
                  {selectedProjectDetail?.client} · {selectedProjectDetail?.budget}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedProjectDetail(null)}>
                <X color={COLORS.textDark} size={22} />
              </TouchableOpacity>
            </View>

            <View style={styles.filterRow}>
              {['Tasks', 'Details', 'Files'].map((sub) => (
                <TouchableOpacity
                  key={sub}
                  style={[styles.filterChip, detailSubTab === sub && styles.filterChipActive]}
                  onPress={() => setDetailSubTab(sub)}
                >
                  <Text style={[styles.filterText, detailSubTab === sub && styles.filterTextActive]}>
                    {sub}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {detailSubTab === 'Tasks' && (
              <View style={styles.detailBox}>
                <Text style={styles.projectTitle}>
                  Completion: {selectedProjectDetail?.progress}%
                </Text>
                <Text style={styles.projectMeta}>
                  {selectedProjectDetail?.tasksCompleted} of {selectedProjectDetail?.tasksTotal} tasks completed
                </Text>
              </View>
            )}

            {detailSubTab === 'Details' && (
              <View style={styles.detailBox}>
                <Text style={styles.projectMeta}>
                  Client: {selectedProjectDetail?.client}
                </Text>
                <Text style={styles.projectMeta}>
                  Deadline: {selectedProjectDetail?.dueDate}
                </Text>
                <Text style={styles.projectMeta}>
                  Budget: {selectedProjectDetail?.budget}
                </Text>
                <Text style={styles.projectMeta}>
                  Notes: {selectedProjectDetail?.description || 'Client project milestone tracking.'}
                </Text>
              </View>
            )}

            {detailSubTab === 'Files' && (
              <View style={styles.detailBox}>
                <Text style={styles.projectTitle}>Project Deliverables</Text>
                <Text style={styles.projectMeta}>• design-system-v1.fig</Text>
                <Text style={styles.projectMeta}>• client-brief-scope.pdf</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => setSelectedProjectDetail(null)}
            >
              <Text style={styles.primaryBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={profileModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.modalTitle}>Edit Profile & Settings</Text>
              <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                <X color={COLORS.textDark} size={22} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={editName}
              onChangeText={setEditName}
            />
            <TextInput
              style={styles.input}
              placeholder="Role / Title"
              value={editTitle}
              onChangeText={setEditTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
              value={editEmail}
              onChangeText={setEditEmail}
            />

            <Text style={styles.fieldLabel}>Country</Text>
            <View style={styles.countryGrid}>
              {COUNTRIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.filterChip, editCountry === c && styles.filterChipActive]}
                  onPress={() => setEditCountry(c)}
                >
                  <Text style={[styles.filterText, editCountry === c && styles.filterTextActive]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={handleSaveProfile}>
              <Text style={styles.primaryBtnText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={projectModalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.modalTitle}>Add New Project</Text>
              <TouchableOpacity onPress={() => setProjectModalVisible(false)}>
                <X color={COLORS.textDark} size={22} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Project Name * (e.g. Website Redesign)"
              value={projectName}
              onChangeText={setProjectName}
            />
            <TextInput
              style={styles.input}
              placeholder="Client * (e.g. Acme Corp)"
              value={clientName}
              onChangeText={setClientName}
            />
            <TextInput
              style={styles.input}
              placeholder="Deadline (e.g. 15 Oct 2026)"
              value={deadline}
              onChangeText={setDeadline}
            />
            <TextInput
              style={styles.input}
              placeholder="Budget (e.g. $1,200)"
              value={budget}
              onChangeText={setBudget}
            />
            <TextInput
              style={[styles.input, { height: 76 }]}
              placeholder="Description (Optional)"
              multiline
              value={description}
              onChangeText={setDescription}
            />

            <TouchableOpacity style={styles.primaryBtn} onPress={handleCreateProject}>
              <Text style={styles.primaryBtnText}>Create Project</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={taskModalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.modalTitle}>Add New Task</Text>
              <TouchableOpacity onPress={() => setTaskModalVisible(false)}>
                <X color={COLORS.textDark} size={22} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Task Name * (e.g. Design homepage UI)"
              value={taskTitle}
              onChangeText={setTaskTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Project Name"
              value={selectedProject}
              onChangeText={setSelectedProject}
            />

            <View style={styles.filterRow}>
              {['Low', 'Medium', 'High'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[styles.filterChip, priority === level && styles.filterChipActive]}
                  onPress={() => setPriority(level)}
                >
                  <Text style={[styles.filterText, priority === level && styles.filterTextActive]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={handleSaveTask}>
              <Text style={styles.primaryBtnText}>Save Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.creamBg },
  obContainer: { flex: 1, padding: 20, justifyContent: 'space-between' },
  obTopBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandBadge: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryGreen,
    letterSpacing: 0.4,
  },
  skipText: { fontSize: 15, fontWeight: '600', color: COLORS.textMuted },
  obHeroCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  obIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.softMint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  obStepTag: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.midGreen,
    backgroundColor: COLORS.softMint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  obTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.textDark,
    textAlign: 'center',
    marginBottom: 10,
  },
  obSubtitle: {
    fontSize: 15,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 16 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { width: 22, backgroundColor: COLORS.primaryGreen },
  authBody: { padding: 20, gap: 10 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  backText: { fontSize: 14, fontWeight: '600', color: COLORS.textDark },
  authTitle: { fontSize: 26, fontWeight: '800', color: COLORS.textDark },
  authSubtitle: { fontSize: 14, color: COLORS.textMuted, marginBottom: 10, lineHeight: 20 },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textDark, marginTop: 4 },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: COLORS.cardBg,
  },
  passwordInput: { flex: 1, paddingVertical: 11, color: COLORS.textDark },
  otpInput: { textAlign: 'center', fontSize: 20, fontWeight: '700', letterSpacing: 6 },
  forgotAlign: { alignSelf: 'flex-end', marginVertical: 4 },
  switchAuthRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
  },
  errorText: {
    color: '#B42318',
    backgroundColor: '#FEF3F2',
    padding: 10,
    borderRadius: 10,
    fontSize: 13,
    fontWeight: '600',
  },
  infoBanner: {
    backgroundColor: COLORS.softMint,
    padding: 12,
    borderRadius: 12,
    marginVertical: 4,
  },
  infoBannerText: { color: COLORS.primaryGreen, fontSize: 13, fontWeight: '600' },
  secondaryBtn: {
    backgroundColor: COLORS.softMint,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryBtnText: { color: COLORS.primaryGreen, fontWeight: '700', fontSize: 14 },
  logoutBtn: {
    backgroundColor: '#FEF3F2',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  logoutBtnText: { color: '#B42318', fontWeight: '700', fontSize: 14 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scrollBody: { padding: 16, paddingBottom: 90 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greeting: { fontSize: 26, fontWeight: '700', color: COLORS.textDark },
  subGreeting: { fontSize: 14, color: COLORS.textMuted, marginTop: 3 },
  screenHeading: { fontSize: 24, fontWeight: '700', color: COLORS.textDark, marginBottom: 14 },
  fabMini: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  statLabel: { fontSize: 13, color: COLORS.textMuted },
  statValue: { fontSize: 24, fontWeight: '700', color: COLORS.primaryGreen, marginTop: 6 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textDark },
  linkText: { fontSize: 14, fontWeight: '600', color: COLORS.primaryGreen },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.primaryGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: { backgroundColor: COLORS.primaryGreen },
  taskTextWrap: { flex: 1 },
  taskTitle: { fontSize: 15, fontWeight: '600', color: COLORS.textDark },
  taskDone: { textDecorationLine: 'line-through', color: COLORS.textMuted },
  taskMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  badge: {
    backgroundColor: COLORS.softAmber,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: COLORS.primaryGreen },
  progressBanner: {
    backgroundColor: COLORS.primaryGreen,
    borderRadius: 20,
    padding: 18,
    marginTop: 10,
  },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  progressPercent: { color: COLORS.amber, fontSize: 22, fontWeight: '800' },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
    marginVertical: 12,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.amber },
  progressNote: { color: '#DCECE3', fontSize: 13 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  searchInput: { flex: 1, paddingVertical: 10, paddingHorizontal: 8, color: COLORS.textDark },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.softMint,
  },
  filterChipActive: { backgroundColor: COLORS.primaryGreen },
  filterText: { color: COLORS.primaryGreen, fontWeight: '600', fontSize: 13 },
  filterTextActive: { color: '#FFFFFF' },
  countryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  projectCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  projectTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  projectTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textDark },
  projectClient: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  statusPill: {
    backgroundColor: COLORS.softMint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPillText: { fontSize: 12, fontWeight: '600', color: COLORS.primaryGreen },
  projectMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  projectMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  miniBarWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  miniBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.softMint,
    borderRadius: 999,
    overflow: 'hidden',
  },
  miniBarFill: { height: '100%', backgroundColor: COLORS.primaryGreen },
  projectPercent: { fontSize: 12, fontWeight: '700', color: COLORS.primaryGreen },
  detailBox: {
    backgroundColor: COLORS.creamBg,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  primaryBtnSmall: {
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  primaryBtnSmallText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    justifyContent: 'space-around',
  },
  navItem: { alignItems: 'center', gap: 3 },
  navLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  navLabelActive: { color: COLORS.primaryGreen },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.cardBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  modalTitle: { fontSize: 19, fontWeight: '700', color: COLORS.textDark },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textDark,
    backgroundColor: COLORS.cardBg,
  },
  primaryBtn: {
    backgroundColor: COLORS.primaryGreen,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});