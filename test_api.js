import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

async function testAPI() {
  try {
    const apiKey = process.env.MARKET_API_KEY;
    console.log('Testing API Key:', apiKey);
    
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=AAPL&apikey=${apiKey}`;
    console.log('Request URL:', url.substring(0, 80) + '...');
    
    const response = await axios.get(url, { timeout: 10000 });
    console.log('Response status:', response.status);
    console.log('Response data keys:', Object.keys(response.data));
    
    if (response.data['Global Quote']) {
      const price = response.data['Global Quote']['05. price'];
      console.log('AAPL Price:', price);
      console.log('✅ API Key is working!');
    } else {
      console.log('❌ No Global Quote data found');
      console.log('Full response:', JSON.stringify(response.data, null, 2));
    }
  } catch (error) {
    console.error('❌ API Test Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testAPI();

