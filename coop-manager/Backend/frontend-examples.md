# Frontend API Integration Examples

This document provides examples of how to call the backend APIs from your React frontend using fetch.

## Base Configuration

```javascript
// src/config/api.js
const API_BASE_URL = 'http://localhost:5000/api';

class ApiClient {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Customer APIs
  async addCustomer(customerData) {
    return this.request('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  }

  async getCustomers() {
    return this.request('/customers');
  }

  async getCustomerById(customerId) {
    return this.request(`/customers/${customerId}`);
  }

  async updateCustomer(customerId, customerData) {
    return this.request(`/customers/${customerId}`, {
      method: 'PUT',
      body: JSON.stringify(customerData),
    });
  }

  async deleteCustomer(customerId) {
    return this.request(`/customers/${customerId}`, {
      method: 'DELETE',
    });
  }

  // Account APIs
  async createAccount(accountData) {
    return this.request('/accounts', {
      method: 'POST',
      body: JSON.stringify(accountData),
    });
  }

  async getAccounts() {
    return this.request('/accounts');
  }

  async getAccountById(accountId) {
    return this.request(`/accounts/${accountId}`);
  }

  async getAccountsByCustomer(customerId) {
    return this.request(`/accounts/customer/${customerId}`);
  }

  async updateAccountLoanStatus(accountId, status) {
    return this.request(`/accounts/${accountId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ LoanStatus: status }),
    });
  }

  // Transaction APIs
  async depositMoney(accountId, amount) {
    return this.request('/transactions/deposit', {
      method: 'POST',
      body: JSON.stringify({ AccountID: accountId, Amount: amount }),
    });
  }

  async withdrawMoney(accountId, amount) {
    return this.request('/transactions/withdraw', {
      method: 'POST',
      body: JSON.stringify({ AccountID: accountId, Amount: amount }),
    });
  }

  async getTransactionHistory(accountId, page = 1, limit = 10) {
    return this.request(`/transactions/account/${accountId}?page=${page}&limit=${limit}`);
  }

  async getAccountBalance(accountId) {
    return this.request(`/transactions/balance/${accountId}`);
  }

  // Loan APIs
  async createLoan(loanData) {
    return this.request('/loans', {
      method: 'POST',
      body: JSON.stringify(loanData),
    });
  }

  async getLoans(page = 1, limit = 10, filters = {}) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters,
    });
    return this.request(`/loans?${params}`);
  }

  async getLoanById(loanId) {
    return this.request(`/loans/${loanId}`);
  }

  async getLoansByCustomer(customerId) {
    return this.request(`/loans/customer/${customerId}`);
  }

  async updateStatus(loanId, status) {
    return this.request(`/loans/${loanId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ Status: status }),
    });
  }

  // Branch APIs
  async createBranch(branchData) {
    return this.request('/branches', {
      method: 'POST',
      body: JSON.stringify(branchData),
    });
  }

  async getBranches() {
    return this.request('/branches');
  }

  async getBranchById(branchId) {
    return this.request(`/branches/${branchId}`);
  }

  // Dashboard APIs
  async getDashboardStats() {
    return this.request('/dashboard/stats');
  }

  async getRecentTransactions(limit = 10) {
    return this.request(`/dashboard/recent-transactions?limit=${limit}`);
  }

  async getAccountDistribution() {
    return this.request('/dashboard/account-distribution');
  }

  async getLoanDistribution() {
    return this.request('/dashboard/loan-distribution');
  }
}

export default new ApiClient();
```

## React Component Examples

### Customer Management

```jsx
// src/components/CustomerForm.jsx
import React, { useState } from 'react';
import api from '../config/api';

const CustomerForm = () => {
  const [formData, setFormData] = useState({
    FirstName: '',
    LastName: '',
    DateOfBirth: '',
    Street: '',
    City: '',
    State: '',
    Pincode: '',
    Email: '',
    PhoneNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await api.addCustomer(formData);
      setMessage('Customer added successfully!');
      setFormData({
        FirstName: '',
        LastName: '',
        DateOfBirth: '',
        Street: '',
        City: '',
        State: '',
        Pincode: '',
        Email: '',
        PhoneNumber: '',
      });
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Customer</h2>
      <div>
        <label>First Name:</label>
        <input
          type="text"
          name="FirstName"
          value={formData.FirstName}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>Last Name:</label>
        <input
          type="text"
          name="LastName"
          value={formData.LastName}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>Date of Birth:</label>
        <input
          type="date"
          name="DateOfBirth"
          value={formData.DateOfBirth}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>Email:</label>
        <input
          type="email"
          name="Email"
          value={formData.Email}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>Phone Number:</label>
        <input
          type="tel"
          name="PhoneNumber"
          value={formData.PhoneNumber}
          onChange={handleChange}
          pattern="[0-9]{10}"
          required
        />
      </div>
      <div>
        <label>Street:</label>
        <input
          type="text"
          name="Street"
          value={formData.Street}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>City:</label>
        <input
          type="text"
          name="City"
          value={formData.City}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>State:</label>
        <input
          type="text"
          name="State"
          value={formData.State}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>Pincode:</label>
        <input
          type="text"
          name="Pincode"
          value={formData.Pincode}
          onChange={handleChange}
          pattern="[0-9]{6}"
          required
        />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? 'Adding...' : 'Add Customer'}
      </button>
      {message && <p>{message}</p>}
    </form>
  );
};

export default CustomerForm;
```

### Transaction Processing

```jsx
// src/components/TransactionForm.jsx
import React, { useState } from 'react';
import api from '../config/api';

const TransactionForm = ({ accountId }) => {
  const [amount, setAmount] = useState('');
  const [transactionType, setTransactionType] = useState('deposit');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      let response;
      if (transactionType === 'deposit') {
        response = await api.depositMoney(accountId, parseFloat(amount));
      } else {
        response = await api.withdrawMoney(accountId, parseFloat(amount));
      }
      setMessage(`${transactionType.charAt(0).toUpperCase() + transactionType.slice(1)} successful!`);
      setAmount('');
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Process Transaction</h3>
      <div>
        <label>Transaction Type:</label>
        <select
          value={transactionType}
          onChange={(e) => setTransactionType(e.target.value)}
        >
          <option value="deposit">Deposit</option>
          <option value="withdraw">Withdraw</option>
        </select>
      </div>
      <div>
        <label>Amount:</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="0.01"
          step="0.01"
          required
        />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? 'Processing...' : `${transactionType.charAt(0).toUpperCase() + transactionType.slice(1)}`}
      </button>
      {message && <p>{message}</p>}
    </form>
  );
};

export default TransactionForm;
```

### Dashboard Component

```jsx
// src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import api from '../config/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsData, transactionsData] = await Promise.all([
          api.getDashboardStats(),
          api.getRecentTransactions(5),
        ]);
        setStats(statsData.data);
        setRecentTransactions(transactionsData.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Customers</h3>
            <p>{stats.totalCustomers}</p>
          </div>
          <div className="stat-card">
            <h3>Total Accounts</h3>
            <p>{stats.totalAccounts}</p>
          </div>
          <div className="stat-card">
            <h3>Total Loans</h3>
            <p>{stats.totalLoans}</p>
          </div>
          <div className="stat-card">
            <h3>Total Deposits</h3>
            <p>₹{stats.totalDeposits.toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h3>Active Accounts</h3>
            <p>{stats.activeAccounts}</p>
          </div>
          <div className="stat-card">
            <h3>Today's Transactions</h3>
            <p>₹{stats.todayTransactions.toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="recent-transactions">
        <h2>Recent Transactions</h2>
        <table>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Customer Name</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {recentTransactions.map((transaction) => (
              <tr key={transaction.TransactionID}>
                <td>{transaction.TransactionID}</td>
                <td>{transaction.CustomerName}</td>
                <td>{transaction.TransactionType}</td>
                <td>₹{transaction.Amount.toLocaleString()}</td>
                <td>{new Date(transaction.TransactionDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
```

### Custom Hook for API Calls

```jsx
// src/hooks/useApi.js
import { useState, useEffect } from 'react';
import api from '../config/api';

export const useApi = (apiFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await apiFunction();
        setData(result);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  return { data, loading, error };
};

// Usage example:
// const { data: customers, loading, error } = useApi(() => api.getCustomers());
```

## Error Handling

```jsx
// src/components/ErrorBoundary.jsx
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong!</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

## Loading States

```jsx
// src/components/LoadingSpinner.jsx
import React from 'react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="loading-spinner">
      <div className="spinner"></div>
      <p>{message}</p>
    </div>
  );
};

export default LoadingSpinner;
```

These examples provide a complete foundation for integrating your React frontend with the backend API. You can adapt and expand these components based on your specific UI requirements and styling preferences.
