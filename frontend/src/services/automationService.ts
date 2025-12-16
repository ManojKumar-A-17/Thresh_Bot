import { API_URL, getDefaultHeaders } from '@/config/api';

export interface AutomationRule {
  _id?: string;
  userId: string;
  symbol: string;
  type: 'buy' | 'sell';
  threshold: number;
  amount: number;
  interval: number;
  enabled: boolean;
  lastChecked?: Date;
  lastTriggered?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export const getAutomationRules = async (): Promise<AutomationRule[]> => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_URL}/automation`, {
      method: 'GET',
      headers: getDefaultHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch automation rules');
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching automation rules:', error);
    throw error;
  }
};

export const createAutomationRule = async (ruleData: Omit<AutomationRule, '_id' | 'userId'>): Promise<AutomationRule> => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_URL}/automation`, {
      method: 'POST',
      headers: getDefaultHeaders(),
      body: JSON.stringify(ruleData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create automation rule');
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error creating automation rule:', error);
    throw error;
  }
};

export const updateAutomationRule = async (
  id: string, 
  ruleData: Partial<Omit<AutomationRule, '_id' | 'userId'>>
): Promise<AutomationRule> => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_URL}/automation/${id}`, {
      method: 'PUT',
      headers: getDefaultHeaders(),
      body: JSON.stringify(ruleData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update automation rule');
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error updating automation rule:', error);
    throw error;
  }
};

export const deleteAutomationRule = async (id: string): Promise<void> => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_URL}/automation/${id}`, {
      method: 'DELETE',
      headers: getDefaultHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete automation rule');
    }
  } catch (error) {
    console.error('Error deleting automation rule:', error);
    throw error;
  }
};

// Manually trigger processing of automation rules
export const triggerAutomationProcessing = async (): Promise<{ success: boolean } & Record<string, any>> => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_URL}/automation/process`, {
      method: 'POST',
      headers: getDefaultHeaders(),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error((data && (data.error || data.message)) || 'Failed to trigger automation processing');
    }

    return data || { success: true };
  } catch (error) {
    console.error('Error triggering automation processing:', error);
    throw error;
  }
};
