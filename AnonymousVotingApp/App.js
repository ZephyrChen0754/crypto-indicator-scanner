import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import AIService from './services/AIService';

// Mock data for demo purposes
const mockVotes = [
  {
    id: '1',
    question: '今天应该穿什么颜色的衣服去面试？',
    options: [
      { id: '1-1', text: '白色', votes: 45 },
      { id: '1-2', text: '黑色', votes: 32 },
      { id: '1-3', text: '蓝色', votes: 28 },
    ],
    image: null,
    totalVotes: 105,
    userVoted: null,
  },
  {
    id: '2',
    question: '周末去哪里放松比较好？',
    options: [
      { id: '2-1', text: '海边', votes: 22 },
      { id: '2-2', text: '山区', votes: 37 },
      { id: '2-3', text: '城市公园', votes: 18 },
      { id: '2-4', text: '在家休息', votes: 25 },
    ],
    image: null,
    totalVotes: 102,
    userVoted: null,
  },
  {
    id: '3',
    question: '你觉得这个项目应该用什么技术栈？',
    options: [
      { id: '3-1', text: 'React Native', votes: 65 },
      { id: '3-2', text: 'Flutter', votes: 32 },
    ],
    image: null,
    totalVotes: 97,
    userVoted: null,
  },
];

const { width, height } = Dimensions.get('window');

export default function App() {
  const [votes, setVotes] = useState(mockVotes);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newVote, setNewVote] = useState({
    question: '',
    options: ['', '', ''],
    image: null,
  });
  const [isAIOptimizing, setIsAIOptimizing] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // Handle vote selection
  const handleVote = (voteId, optionId) => {
    setVotes(prevVotes => 
      prevVotes.map(vote => {
        if (vote.id === voteId && vote.userVoted === null) {
          const updatedOptions = vote.options.map(option => 
            option.id === optionId 
              ? { ...option, votes: option.votes + 1 } 
              : option
          );
          return {
            ...vote,
            options: updatedOptions,
            totalVotes: vote.totalVotes + 1,
            userVoted: optionId,
          };
        }
        return vote;
      })
    );
  };

  // Handle image selection
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('需要访问相册权限才能选择图片');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  // AI优化问题
  const optimizeQuestionWithAI = async () => {
    if (!newVote.question.trim()) {
      Alert.alert('请先输入问题');
      return;
    }
    
    setIsAIOptimizing(true);
    try {
      const optimizedQuestion = await AIService.optimizeQuestion(newVote.question);
      setNewVote(prev => ({
        ...prev,
        question: optimizedQuestion
      }));
    } catch (error) {
      console.error('AI问题优化失败:', error);
      Alert.alert('AI优化失败，请重试');
    } finally {
      setIsAIOptimizing(false);
    }
  };

  // AI生成选项
  const generateOptionsWithAI = async () => {
    if (!newVote.question.trim()) {
      Alert.alert('请先输入问题');
      return;
    }
    
    setIsAIOptimizing(true);
    try {
      const validOptions = newVote.options.filter(opt => opt.trim() !== '');
      const generatedOptions = await AIService.generateOptions(newVote.question, validOptions);
      
      // 限制选项数量为最多4个
      const updatedOptions = generatedOptions.slice(0, 4);
      
      // 如果少于4个，补充空字符串
      while (updatedOptions.length < 4) {
        updatedOptions.push('');
      }
      
      setNewVote(prev => ({
        ...prev,
        options: updatedOptions
      }));
    } catch (error) {
      console.error('AI选项生成失败:', error);
      Alert.alert('AI生成失败，请重试');
    } finally {
      setIsAIOptimizing(false);
    }
  };

  // AI优化选项
  const optimizeOptionsWithAI = async () => {
    if (!newVote.question.trim()) {
      Alert.alert('请先输入问题');
      return;
    }
    
    const validOptions = newVote.options.filter(opt => opt.trim() !== '');
    if (validOptions.length < 2) {
      Alert.alert('至少需要2个选项才能优化');
      return;
    }
    
    setIsAIOptimizing(true);
    try {
      const optimizedOptions = await AIService.optimizeOptions(newVote.question, validOptions);
      
      // 保持选项数量一致，补充空字符串
      const updatedOptions = [...optimizedOptions];
      while (updatedOptions.length < 4) {
        updatedOptions.push('');
      }
      
      setNewVote(prev => ({
        ...prev,
        options: updatedOptions
      }));
    } catch (error) {
      console.error('AI选项优化失败:', error);
      Alert.alert('AI优化失败，请重试');
    } finally {
      setIsAIOptimizing(false);
    }
  };

  // Add new vote
  const addNewVote = () => {
    if (!newVote.question.trim()) {
      Alert.alert('请输入问题');
      return;
    }

    const validOptions = newVote.options.filter(opt => opt.trim() !== '');
    if (validOptions.length < 2) {
      Alert.alert('至少需要2个选项');
      return;
    }

    const newVoteObj = {
      id: `${Date.now()}`,
      question: newVote.question,
      options: validOptions.map((opt, idx) => ({
        id: `${Date.now()}-${idx}`,
        text: opt,
        votes: 0,
      })),
      image: selectedImage,
      totalVotes: 0,
      userVoted: null,
    };

    setVotes([newVoteObj, ...votes]);
    setNewVote({
      question: '',
      options: ['', '', ''],
      image: null,
    });
    setSelectedImage(null);
    setShowCreateModal(false);
  };

  // Calculate percentage for an option
  const getPercentage = (votesCount, totalVotes) => {
    if (totalVotes === 0) return 0;
    return Math.round((votesCount / totalVotes) * 100);
  };

  // Current vote to display
  const currentVote = votes[currentCardIndex];

  if (!currentVote) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.emptyText}>暂无投票内容</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ExpoStatusBar style="auto" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="person-circle-outline" size={30} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>匿名投票</Text>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add-circle-outline" size={30} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Card Container */}
        <View style={styles.cardContainer}>
          {/* Vote Card */}
          <View style={styles.voteCard}>
            {/* Question */}
            <Text style={styles.questionText}>{currentVote.question}</Text>
            
            {/* Optional Image */}
            {currentVote.image && (
              <Image 
                source={{ uri: currentVote.image }} 
                style={styles.questionImage}
                resizeMode="cover"
              />
            )}
            
            {/* Options */}
            <View style={styles.optionsContainer}>
              {currentVote.options.map((option, index) => {
                const percentage = getPercentage(option.votes, currentVote.totalVotes);
                const hasVoted = currentVote.userVoted !== null;
                
                return (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.optionButton,
                      hasVoted && currentVote.userVoted === option.id && styles.selectedOption
                    ]}
                    onPress={() => !hasVoted && handleVote(currentVote.id, option.id)}
                    disabled={hasVoted}
                  >
                    <View style={styles.optionContent}>
                      <Text style={styles.optionText}>{option.text}</Text>
                      
                      {hasVoted && (
                        <View style={styles.resultContainer}>
                          <View style={styles.progressBar}>
                            <View 
                              style={[
                                styles.progressFill, 
                                { width: `${percentage}%` }
                              ]} 
                            />
                          </View>
                          <Text style={styles.resultText}>{percentage}% ({option.votes})</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
          
          {/* Card Indicators */}
          <View style={styles.indicatorContainer}>
            {votes.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  index === currentCardIndex && styles.activeIndicator
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      {/* Create Vote Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Ionicons name="close" size={30} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>发起投票</Text>
            <TouchableOpacity onPress={addNewVote}>
              <Text style={styles.modalSubmitText}>发布</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputWithButton}>
              <TextInput
                style={[styles.questionInput, {marginBottom: 10}]}
                placeholder="请输入你的问题（160字以内）"
                value={newVote.question}
                onChangeText={(text) => 
                  setNewVote({...newVote, question: text.length <= 160 ? text : text.substring(0, 160)})
                }
                multiline
                maxLength={160}
              />
              <View style={styles.aiButtonContainer}>
                <TouchableOpacity 
                  style={[styles.aiButton, isAIOptimizing && styles.aiButtonDisabled]}
                  onPress={optimizeQuestionWithAI}
                  disabled={isAIOptimizing}
                >
                  <Ionicons name="sparkles" size={16} color="#fff" />
                  <Text style={styles.aiButtonText}>AI优化问题</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <Text style={styles.characterCount}>{newVote.question.length}/160</Text>
            
            {newVote.image && (
              <Image 
                source={{ uri: newVote.image }} 
                style={styles.previewImage}
              />
            )}
            
            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
              <Ionicons name="image-outline" size={24} color="#333" />
              <Text style={styles.imageButtonText}>添加图片</Text>
            </TouchableOpacity>
            
            <View style={styles.optionsHeader}>
              <Text style={styles.optionsLabel}>选项（至少2个，最多4个）</Text>
              <View style={styles.aiOptionsButtonContainer}>
                <TouchableOpacity 
                  style={[styles.aiButtonSmall, isAIOptimizing && styles.aiButtonDisabled]}
                  onPress={generateOptionsWithAI}
                  disabled={isAIOptimizing}
                >
                  <Ionicons name="sparkles" size={14} color="#fff" />
                  <Text style={styles.aiButtonTextSmall}>AI生成</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.aiButtonSmall, isAIOptimizing && styles.aiButtonDisabled, {marginLeft: 8}]}
                  onPress={optimizeOptionsWithAI}
                  disabled={isAIOptimizing}
                >
                  <Ionicons name="refresh" size={14} color="#fff" />
                  <Text style={styles.aiButtonTextSmall}>AI优化</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            {newVote.options.map((option, index) => (
              <View key={index} style={styles.optionInputContainer}>
                <Text style={styles.optionNumber}>{index + 1}.</Text>
                <TextInput
                  style={styles.optionInput}
                  placeholder={`选项 ${index + 1}（25字以内）`}
                  value={option}
                  onChangeText={(text) => {
                    const newOptions = [...newVote.options];
                    newOptions[index] = text.length <= 25 ? text : text.substring(0, 25);
                    setNewVote({...newVote, options: newOptions});
                  }}
                  maxLength={25}
                />
              </View>
            ))}
            
            {newVote.options.filter(opt => opt.trim() !== '').length < 4 && (
              <TouchableOpacity 
                style={styles.addOptionButton}
                onPress={() => {
                  if (newVote.options.some(opt => opt.trim() === '')) return;
                  setNewVote({
                    ...newVote,
                    options: [...newVote.options, '']
                  });
                }}
              >
                <Ionicons name="add" size={20} color="#007AFF" />
                <Text style={styles.addOptionText}>添加选项</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerButton: {
    padding: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cardContainer: {
    width: '100%',
    alignItems: 'center',
  },
  voteCard: {
    width: width * 0.9,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  questionImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
  },
  optionsContainer: {
    marginTop: 10,
  },
  optionButton: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  selectedOption: {
    backgroundColor: '#e8f4ff',
    borderWidth: 1,
    borderColor: '#007AFF',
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
  },
  resultContainer: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  progressBar: {
    width: 100,
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  resultText: {
    fontSize: 12,
    color: '#666',
  },
  indicatorContainer: {
    flexDirection: 'row',
    marginTop: 20,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: '#007AFF',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalSubmitText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  questionInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    height: 120,
    textAlignVertical: 'top',
  },
  characterCount: {
    textAlign: 'right',
    marginTop: 5,
    fontSize: 12,
    color: '#666',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginVertical: 15,
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  imageButtonText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  optionsLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  optionInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  optionNumber: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 10,
    color: '#333',
    minWidth: 20,
  },
  optionInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  addOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 10,
    borderStyle: 'dashed',
  },
  addOptionText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
  inputWithButton: {
    position: 'relative',
  },
  aiButtonContainer: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    zIndex: 1,
  },
  aiButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  aiButtonSmall: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
  },
  aiButtonDisabled: {
    backgroundColor: '#ccc',
  },
  aiButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
  },
  aiButtonTextSmall: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  optionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  aiOptionsButtonContainer: {
    flexDirection: 'row',
  },
});