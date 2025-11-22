import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, Image, Modal, Button, FlatList, SafeAreaView, Dimensions, PanResponder } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';

// 模拟数据库
let votesDB = {};
let pollsDB = [];
let pollIdCounter = 1;

const App = () => {
  const [currentView, setCurrentView] = useState('home'); // 'home', 'create', 'ai'
  const [polls, setPolls] = useState([]);
  const [newPoll, setNewPoll] = useState({
    question: '',
    options: ['', '', ''],
    image: null
  });
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedPollIndex, setSelectedPollIndex] = useState(0);
  const [aiInput, setAiInput] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [aiMode, setAiMode] = useState(''); // 'question', 'options'
  const [modalVisible, setModalVisible] = useState(false);

  // 初始化示例投票
  useEffect(() => {
    const samplePolls = [
      {
        id: 1,
        question: "今天晚上吃什么？",
        options: [
          { text: "火锅", votes: 15 },
          { text: "烧烤", votes: 8 },
          { text: "日料", votes: 12 }
        ],
        image: null,
        totalVotes: 35
      },
      {
        id: 2,
        question: "周末去哪里玩比较好？",
        options: [
          { text: "爬山", votes: 10 },
          { text: "看电影", votes: 14 },
          { text: "购物", votes: 9 },
          { text: "宅家", votes: 7 }
        ],
        image: null,
        totalVotes: 40
      },
      {
        id: 3,
        question: "你觉得哪个颜色最舒服？",
        options: [
          { text: "蓝色", votes: 22 },
          { text: "绿色", votes: 18 },
          { text: "白色", votes: 10 }
        ],
        image: null,
        totalVotes: 50
      }
    ];
    pollsDB = {};
    pollsDB[1] = samplePolls[0];
    pollsDB[2] = samplePolls[1];
    pollsDB[3] = samplePolls[2];
    setPolls(samplePolls);
  }, []);

  // 选择图片
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5
    });

    if (!result.canceled) {
      setNewPoll({ ...newPoll, image: result.assets[0].uri });
    }
  };

  // 添加选项
  const addOption = () => {
    if (newPoll.options.length < 4) {
      setNewPoll({ ...newPoll, options: [...newPoll.options, ''] });
    }
  };

  // 删除选项
  const removeOption = (index) => {
    if (newPoll.options.length > 2) {
      const newOptions = [...newPoll.options];
      newOptions.splice(index, 1);
      setNewPoll({ ...newPoll, options: newOptions });
    }
  };

  // 更新选项文本
  const updateOption = (index, text) => {
    const newOptions = [...newPoll.options];
    newOptions[index] = text;
    setNewPoll({ ...newPoll, options: newOptions });
  };

  // 创建投票
  const createPoll = () => {
    if (newPoll.question.trim() === '') {
      Alert.alert('错误', '问题不能为空');
      return;
    }
    
    if (newPoll.question.length > 160) {
      Alert.alert('错误', '问题不能超过160字');
      return;
    }
    
    const validOptions = newPoll.options.filter(option => option.trim() !== '');
    if (validOptions.length < 2) {
      Alert.alert('错误', '至少需要2个选项');
      return;
    }
    
    for (const option of validOptions) {
      if (option.length > 25) {
        Alert.alert('错误', '每个选项不能超过25字');
        return;
      }
    }
    
    const poll = {
      id: pollIdCounter++,
      question: newPoll.question,
      options: validOptions.map(text => ({ text, votes: 0 })),
      image: newPoll.image,
      totalVotes: 0
    };
    
    pollsDB[poll.id] = poll;
    setPolls([...polls, poll]);
    
    // 重置表单
    setNewPoll({
      question: '',
      options: ['', '', ''],
      image: null
    });
    
    setCurrentView('home');
    Alert.alert('成功', '投票创建成功！');
  };

  // 投票功能
  const vote = (optionIndex) => {
    if (selectedOption !== null) return; // 防止重复投票
    
    const currentPoll = polls[selectedPollIndex];
    const updatedPoll = { ...currentPoll };
    updatedPoll.options[optionIndex].votes += 1;
    updatedPoll.totalVotes += 1;
    
    pollsDB[updatedPoll.id] = updatedPoll;
    
    const updatedPolls = [...polls];
    updatedPolls[selectedPollIndex] = updatedPoll;
    setPolls(updatedPolls);
    
    setSelectedOption(optionIndex);
  };

  // AI功能
  const callAI = async () => {
    if (!aiInput.trim()) {
      Alert.alert('错误', '请输入要优化的内容');
      return;
    }
    
    try {
      // 这里是模拟AI响应，实际使用时需要替换为真正的DeepSeek API调用
      let response;
      
      if (aiMode === 'question') {
        // 模拟问题优化
        response = `如何选择最适合自己的运动方式？\n\n优化建议：\n- 考虑个人兴趣和身体状况\n- 选择可持续进行的运动\n- 循序渐进，避免过度`;
      } else if (aiMode === 'options') {
        // 模拟选项生成
        response = `推荐选项：\n1. 跑步 - 简单易行，适合初学者\n2. 游泳 - 全身运动，对关节友好\n3. 瑜伽 - 放松身心，提高柔韧性\n4. 健身房 - 针对性强，效果明显`;
      } else {
        // 模拟通用优化
        response = `优化后的内容：\n${aiInput}\n\n优化建议：\n- 语言更简洁明了\n- 突出核心问题\n- 便于他人理解`;
      }
      
      setAiOutput(response);
    } catch (error) {
      console.error('AI调用错误:', error);
      Alert.alert('错误', 'AI服务暂时不可用，请稍后重试');
    }
  };

  // 获取投票百分比
  const getPercentage = (votes, total) => {
    if (total === 0) return 0;
    return Math.round((votes / total) * 100);
  };

  // 渲染投票卡片
  const renderPollCard = (poll, index) => {
    return (
      <View key={poll.id} style={styles.pollCard}>
        <Text style={styles.questionText}>{poll.question}</Text>
        
        {poll.image && (
          <Image source={{ uri: poll.image }} style={styles.pollImage} />
        )}
        
        <View style={styles.optionsContainer}>
          {poll.options.map((option, optionIndex) => {
            const percentage = getPercentage(option.votes, poll.totalVotes);
            const isSelected = selectedOption === optionIndex;
            
            return (
              <TouchableOpacity
                key={optionIndex}
                style={[
                  styles.optionButton,
                  isSelected && styles.selectedOption
                ]}
                onPress={() => vote(optionIndex)}
                disabled={selectedOption !== null}
              >
                <View style={styles.optionContent}>
                  <Text style={styles.optionText}>{option.text}</Text>
                  {selectedOption !== null && (
                    <View style={styles.voteInfo}>
                      <Text style={styles.votePercentage}>{percentage}%</Text>
                      <Text style={styles.voteCount}>{option.votes}票</Text>
                    </View>
                  )}
                </View>
                
                {selectedOption !== null && (
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill,
                        { width: `${percentage}%` }
                      ]} 
                    />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 主页视图
  const renderHomeView = () => (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>匿名投票</Text>
        <TouchableOpacity 
          style={styles.createButton} 
          onPress={() => setCurrentView('create')}
        >
          <Text style={styles.createButtonText}>+</Text>
        </TouchableOpacity>
      </View>
      
      {polls.length > 0 ? (
        <ScrollView 
          style={styles.pollsContainer}
          showsVerticalScrollIndicator={false}
        >
          {polls.map((poll, index) => renderPollCard(poll, index))}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>还没有投票，快创建一个吧！</Text>
        </View>
      )}
    </SafeAreaView>
  );

  // 创建投票视图
  const renderCreateView = () => (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => setCurrentView('home')}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>创建投票</Text>
        <View style={styles.headerSpacer} />
      </View>
      
      <ScrollView style={styles.formContainer}>
        <TextInput
          style={styles.questionInput}
          placeholder="输入你的问题（最多160字）"
          value={newPoll.question}
          onChangeText={(text) => setNewPoll({ ...newPoll, question: text })}
          multiline
          maxLength={160}
        />
        
        <View style={styles.optionsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>投票选项</Text>
            <TouchableOpacity 
              style={styles.addButton} 
              onPress={addOption}
              disabled={newPoll.options.length >= 4}
            >
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>
          
          {newPoll.options.map((option, index) => (
            <View key={index} style={styles.optionRow}>
              <TextInput
                style={styles.optionInput}
                placeholder={`选项 ${index + 1}（最多25字）`}
                value={option}
                onChangeText={(text) => updateOption(index, text)}
                maxLength={25}
              />
              {newPoll.options.length > 2 && (
                <TouchableOpacity 
                  style={styles.removeButton} 
                  onPress={() => removeOption(index)}
                >
                  <Text style={styles.removeButtonText}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
        
        <View style={styles.imageSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>添加图片（可选）</Text>
          </View>
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            <Text style={styles.imagePickerText}>选择图片</Text>
          </TouchableOpacity>
          {newPoll.image && (
            <Image source={{ uri: newPoll.image }} style={styles.selectedImage} />
          )}
        </View>
        
        <View style={styles.aiSection}>
          <Text style={styles.sectionTitle}>AI助手</Text>
          <View style={styles.aiButtons}>
            <TouchableOpacity 
              style={styles.aiButton}
              onPress={() => {
                setAiInput(newPoll.question);
                setAiMode('question');
                setCurrentView('ai');
              }}
            >
              <Text style={styles.aiButtonText}>优化问题</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.aiButton}
              onPress={() => {
                setAiInput(newPoll.options.join('\n'));
                setAiMode('options');
                setCurrentView('ai');
              }}
            >
              <Text style={styles.aiButtonText}>生成选项</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <TouchableOpacity style={styles.submitButton} onPress={createPoll}>
          <Text style={styles.submitButtonText}>创建投票</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );

  // AI助手视图
  const renderAiView = () => (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => setCurrentView(currentView === 'ai' ? 'create' : 'home')}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>AI助手</Text>
        <View style={styles.headerSpacer} />
      </View>
      
      <View style={styles.aiContainer}>
        <TextInput
          style={styles.aiInput}
          placeholder={`输入需要${aiMode === 'question' ? '优化的问题' : aiMode === 'options' ? '参考的选项' : '优化的内容'}...`}
          value={aiInput}
          onChangeText={setAiInput}
          multiline
        />
        
        <TouchableOpacity style={styles.aiCallButton} onPress={callAI}>
          <Text style={styles.aiCallButtonText}>AI处理</Text>
        </TouchableOpacity>
        
        {aiOutput ? (
          <View style={styles.aiOutputContainer}>
            <Text style={styles.aiOutputTitle}>AI建议:</Text>
            <Text style={styles.aiOutputText}>{aiOutput}</Text>
            
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => {
                if (aiMode === 'question') {
                  setNewPoll({ ...newPoll, question: aiOutput });
                } else if (aiMode === 'options') {
                  const newOptions = aiOutput
                    .split('\n')
                    .filter(line => line.trim().startsWith('1.') || 
                                  line.trim().startsWith('2.') || 
                                  line.trim().startsWith('3.') || 
                                  line.trim().startsWith('4.'))
                    .map(line => line.replace(/^\d+\.\s*/, '').split(' - ')[0])
                    .filter(opt => opt && opt.trim());
                  
                  if (newOptions.length >= 2) {
                    setNewPoll({ ...newPoll, options: newOptions });
                  }
                }
                setCurrentView('create');
              }}
            >
              <Text style={styles.applyButtonText}>应用到投票</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.aiPlaceholder}>
            <Text style={styles.aiPlaceholderText}>AI处理结果将显示在这里</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );

  // 根据当前视图渲染内容
  return (
    <View style={{ flex: 1 }}>
      {currentView === 'home' && renderHomeView()}
      {currentView === 'create' && renderCreateView()}
      {currentView === 'ai' && renderAiView()}
    </View>
  );
};

// 样式定义
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 18,
    color: '#007AFF',
  },
  headerSpacer: {
    width: 20,
  },
  createButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  pollsContainer: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  pollCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    lineHeight: 24,
  },
  pollImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 15,
  },
  optionsContainer: {
    marginTop: 10,
  },
  optionButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  selectedOption: {
    backgroundColor: '#e3f2fd',
    borderWidth: 2,
    borderColor: '#2196f3',
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  voteInfo: {
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  votePercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196f3',
  },
  voteCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2196f3',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  formContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  questionInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    height: 120,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  optionsSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  optionInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginRight: 10,
  },
  removeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ff4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  imageSection: {
    marginBottom: 20,
  },
  imagePicker: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  imagePickerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  selectedImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginTop: 10,
  },
  aiSection: {
    marginBottom: 20,
  },
  aiButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  aiButton: {
    flex: 1,
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 10,
  },
  aiButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  aiContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  aiInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    height: 150,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  aiCallButton: {
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  aiCallButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  aiOutputContainer: {
    flex: 1,
  },
  aiOutputTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  aiOutputText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  applyButton: {
    backgroundColor: '#ff9800',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  aiPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiPlaceholderText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default App;