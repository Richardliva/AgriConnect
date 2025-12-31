import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { mockSTKPush, formatPhoneForMpesa } from '../../../services/mpesaService';

const MPesaScreen = () => {
  const [phoneNumber, setPhoneNumber] = useState('0712345678');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Crop Payment');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([
    { id: 1, type: 'received', from: 'John Kamau', amount: 8400, date: '2024-01-15', status: 'completed' },
    { id: 2, type: 'sent', to: 'Seed Supplier', amount: 3500, date: '2024-01-14', status: 'completed' },
    { id: 3, type: 'received', from: 'AgriConnect', amount: 15000, date: '2024-01-13', status: 'completed' },
  ]);

  const handleSendMoney = async () => {
    if (!phoneNumber || !amount) {
      Alert.alert('Error', 'Please enter phone number and amount');
      return;
    }

    if (parseFloat(amount) < 10) {
      Alert.alert('Error', 'Minimum amount is KES 10');
      return;
    }

    setLoading(true);
    try {
      const formattedPhone = formatPhoneForMpesa(phoneNumber);
      const result = await mockSTKPush(formattedPhone, amount, 'AGRICONNECT');
      
      if (result.success) {
        Alert.alert(
          'Success',
          result.message,
          [
            {
              text: 'OK',
              onPress: () => {
                // Add to transaction history
                setTransactions([
                  {
                    id: transactions.length + 1,
                    type: 'sent',
                    to: phoneNumber,
                    amount: parseFloat(amount),
                    date: new Date().toLocaleDateString(),
                    status: 'pending'
                  },
                  ...transactions
                ]);
                setAmount('');
              }
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send payment request');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = () => {
    Alert.alert('Withdraw Funds', 'Withdrawal feature coming soon!');
  };

  const getTransactionIcon = (type) => {
    return type === 'received' ? 'arrow-down' : 'arrow-up';
  };

  const getTransactionColor = (type) => {
    return type === 'received' ? '#2E7D32' : '#D32F2F';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>M-Pesa</Text>
          <Text style={styles.subtitle}>Secure Mobile Payments</Text>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>KES 24,560</Text>
          <View style={styles.balanceActions}>
            <TouchableOpacity style={styles.balanceButton} onPress={() => Alert.alert('Add Money', 'Feature coming soon')}>
              <MaterialCommunityIcons name="plus-circle" size={20} color="#fff" />
              <Text style={styles.balanceButtonText}>Add Money</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.balanceButton} onPress={handleWithdraw}>
              <MaterialCommunityIcons name="bank-transfer" size={20} color="#fff" />
              <Text style={styles.balanceButtonText}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Send Money Form */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Send Money</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="07XX XXX XXX"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Amount (KES)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Payment for crops"
              value={description}
              onChangeText={setDescription}
            />
          </View>

          <TouchableOpacity
            style={[styles.sendButton, loading && styles.disabledButton]}
            onPress={handleSendMoney}
            disabled={loading}
          >
            <MaterialCommunityIcons name="send" size={20} color="#fff" />
            <Text style={styles.sendButtonText}>
              {loading ? 'Processing...' : 'Send Money'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        <View style={styles.transactionsCard}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          
          {transactions.map((transaction) => (
            <View key={transaction.id} style={styles.transactionItem}>
              <View style={styles.transactionIconContainer}>
                <MaterialCommunityIcons
                  name={getTransactionIcon(transaction.type)}
                  size={24}
                  color={getTransactionColor(transaction.type)}
                />
              </View>
              
              <View style={styles.transactionDetails}>
                <Text style={styles.transactionTitle}>
                  {transaction.type === 'received' ? `From: ${transaction.from}` : `To: ${transaction.to}`}
                </Text>
                <Text style={styles.transactionDate}>{transaction.date}</Text>
              </View>
              
              <View style={styles.transactionAmount}>
                <Text style={[
                  styles.amountText,
                  { color: getTransactionColor(transaction.type) }
                ]}>
                  {transaction.type === 'received' ? '+' : '-'} KES {transaction.amount.toLocaleString()}
                </Text>
                <Text style={[
                  styles.statusText,
                  transaction.status === 'completed' ? styles.statusCompleted : styles.statusPending
                ]}>
                  {transaction.status}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <MaterialCommunityIcons name="information" size={20} color="#1976D2" />
          <Text style={styles.infoText}>
            For production M-Pesa integration, register on Safaricom Daraja API platform
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  balanceCard: {
    backgroundColor: '#00796B',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    elevation: 4,
  },
  balanceLabel: {
    color: '#B2DFDB',
    fontSize: 14,
  },
  balanceAmount: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  balanceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  balanceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#004D40',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  balanceButtonText: {
    color: '#fff',
    marginLeft: 5,
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#00796B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: '#80CBC4',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  transactionsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  transactionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0F2F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  transactionDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusText: {
    fontSize: 12,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  statusCompleted: {
    color: '#2E7D32',
  },
  statusPending: {
    color: '#FF9800',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    marginHorizontal: 20,
    marginBottom: 30,
    padding: 15,
    borderRadius: 8,
  },
  infoText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#1976D2',
  },
});

export default MPesaScreen;
