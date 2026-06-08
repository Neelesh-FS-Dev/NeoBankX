// Curated Indian-flavoured reference data used by the seed generator.
// Kept deterministic-friendly: callers pass their own RNG/faker instance.

export const FIRST_NAMES_MALE = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan',
  'Krishna', 'Ishaan', 'Rohan', 'Rahul', 'Karan', 'Aman', 'Nikhil', 'Rajesh',
  'Suresh', 'Amit', 'Vikram', 'Sandeep', 'Manish', 'Deepak', 'Pranav', 'Harsh',
  'Yash', 'Siddharth', 'Aryan', 'Kabir', 'Dhruv', 'Anil',
];

export const FIRST_NAMES_FEMALE = [
  'Saanvi', 'Aanya', 'Aadhya', 'Ananya', 'Diya', 'Ira', 'Pari', 'Anika',
  'Navya', 'Sara', 'Priya', 'Pooja', 'Neha', 'Sneha', 'Divya', 'Kavya',
  'Meera', 'Riya', 'Shreya', 'Anjali', 'Nisha', 'Swati', 'Tara', 'Ishita',
  'Aishwarya', 'Lakshmi', 'Deepika', 'Komal', 'Sakshi', 'Trisha',
];

export const LAST_NAMES = [
  'Sharma', 'Verma', 'Gupta', 'Patel', 'Reddy', 'Nair', 'Iyer', 'Rao',
  'Mehta', 'Shah', 'Singh', 'Kumar', 'Joshi', 'Desai', 'Chopra', 'Kapoor',
  'Malhotra', 'Bose', 'Banerjee', 'Mukherjee', 'Pillai', 'Menon', 'Naidu',
  'Bhat', 'Kulkarni', 'Deshmukh', 'Jadhav', 'Yadav', 'Mishra', 'Pandey',
];

// city, state, sample pincode prefix
export const CITIES: Array<{ city: string; state: string; pin: string }> = [
  { city: 'Mumbai', state: 'Maharashtra', pin: '4000' },
  { city: 'Delhi', state: 'Delhi', pin: '1100' },
  { city: 'Bengaluru', state: 'Karnataka', pin: '5600' },
  { city: 'Hyderabad', state: 'Telangana', pin: '5000' },
  { city: 'Chennai', state: 'Tamil Nadu', pin: '6000' },
  { city: 'Kolkata', state: 'West Bengal', pin: '7000' },
  { city: 'Pune', state: 'Maharashtra', pin: '4110' },
  { city: 'Ahmedabad', state: 'Gujarat', pin: '3800' },
  { city: 'Jaipur', state: 'Rajasthan', pin: '3020' },
  { city: 'Lucknow', state: 'Uttar Pradesh', pin: '2260' },
  { city: 'Surat', state: 'Gujarat', pin: '3950' },
  { city: 'Indore', state: 'Madhya Pradesh', pin: '4520' },
  { city: 'Chandigarh', state: 'Chandigarh', pin: '1600' },
  { city: 'Kochi', state: 'Kerala', pin: '6820' },
  { city: 'Coimbatore', state: 'Tamil Nadu', pin: '6410' },
];

export const OCCUPATIONS = [
  'Software Engineer', 'Data Analyst', 'Doctor', 'Chartered Accountant',
  'Teacher', 'Business Owner', 'Marketing Manager', 'Civil Engineer',
  'Designer', 'Sales Executive', 'Consultant', 'Bank Officer',
  'Government Employee', 'Architect', 'Pharmacist',
];

export const EMPLOYERS = [
  'Infosys', 'TCS', 'Wipro', 'HCL Technologies', 'Tech Mahindra', 'Reliance',
  'Flipkart', 'Zomato', 'Paytm', 'HDFC Bank', 'ICICI Bank', 'Self Employed',
  'Cognizant', 'Accenture India', 'Razorpay',
];

// merchant, category, channel-bias
export const MERCHANTS: Array<{
  name: string;
  category: 'FOOD' | 'SHOPPING' | 'TRAVEL' | 'UTILITIES' | 'ENTERTAINMENT' | 'INVESTMENTS' | 'OTHERS';
  min: number;
  max: number;
}> = [
  { name: 'Amazon', category: 'SHOPPING', min: 299, max: 18000 },
  { name: 'Flipkart', category: 'SHOPPING', min: 249, max: 22000 },
  { name: 'Myntra', category: 'SHOPPING', min: 499, max: 6000 },
  { name: 'DMart', category: 'SHOPPING', min: 350, max: 4500 },
  { name: 'BigBasket', category: 'SHOPPING', min: 400, max: 3500 },
  { name: 'Reliance Fresh', category: 'SHOPPING', min: 200, max: 3000 },
  { name: 'Swiggy', category: 'FOOD', min: 120, max: 1200 },
  { name: 'Zomato', category: 'FOOD', min: 130, max: 1400 },
  { name: 'Domino’s Pizza', category: 'FOOD', min: 250, max: 1500 },
  { name: 'Starbucks', category: 'FOOD', min: 200, max: 900 },
  { name: 'Uber', category: 'TRAVEL', min: 80, max: 1200 },
  { name: 'Ola', category: 'TRAVEL', min: 75, max: 1100 },
  { name: 'IRCTC', category: 'TRAVEL', min: 350, max: 4500 },
  { name: 'MakeMyTrip', category: 'TRAVEL', min: 1500, max: 35000 },
  { name: 'IndianOil', category: 'TRAVEL', min: 500, max: 4000 },
  { name: 'Netflix', category: 'ENTERTAINMENT', min: 199, max: 649 },
  { name: 'Spotify', category: 'ENTERTAINMENT', min: 119, max: 199 },
  { name: 'Hotstar', category: 'ENTERTAINMENT', min: 299, max: 1499 },
  { name: 'BookMyShow', category: 'ENTERTAINMENT', min: 200, max: 2000 },
  { name: 'Airtel', category: 'UTILITIES', min: 199, max: 1200 },
  { name: 'Jio', category: 'UTILITIES', min: 199, max: 999 },
  { name: 'Tata Power', category: 'UTILITIES', min: 500, max: 4500 },
  { name: 'Mahanagar Gas', category: 'UTILITIES', min: 300, max: 1500 },
  { name: 'Groww', category: 'INVESTMENTS', min: 500, max: 25000 },
  { name: 'Zerodha', category: 'INVESTMENTS', min: 1000, max: 50000 },
];

export const BANKS = [
  'HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra',
  'Punjab National Bank', 'Bank of Baroda', 'Yes Bank', 'IndusInd Bank', 'IDFC First',
];

export const MUTUAL_FUNDS = [
  'Axis Bluechip Fund', 'Mirae Asset Large Cap', 'Parag Parikh Flexi Cap',
  'SBI Small Cap Fund', 'HDFC Mid-Cap Opportunities', 'ICICI Pru Technology',
  'Nippon India Growth', 'Quant Active Fund', 'UTI Nifty 50 Index',
  'Kotak Emerging Equity',
];

export const STOCKS = [
  { name: 'Reliance Industries', symbol: 'RELIANCE' },
  { name: 'Tata Consultancy Services', symbol: 'TCS' },
  { name: 'HDFC Bank', symbol: 'HDFCBANK' },
  { name: 'Infosys', symbol: 'INFY' },
  { name: 'ICICI Bank', symbol: 'ICICIBANK' },
  { name: 'Bharti Airtel', symbol: 'BHARTIARTL' },
  { name: 'ITC', symbol: 'ITC' },
  { name: 'Larsen & Toubro', symbol: 'LT' },
  { name: 'Tata Motors', symbol: 'TATAMOTORS' },
  { name: 'Adani Enterprises', symbol: 'ADANIENT' },
];

export const UPI_HANDLES = ['oksbi', 'okhdfcbank', 'okicici', 'okaxis', 'ybl', 'paytm', 'apl'];

export const SUPPORT_SUBJECTS = [
  'Transaction failed but amount debited',
  'Unable to complete KYC verification',
  'Card not working for online payment',
  'Wrong EMI amount charged',
  'Did not receive cashback',
  'UPI payment stuck in pending',
  'Request to increase card limit',
  'Account statement not generating',
  'Suspicious transaction on my card',
  'How to close my fixed deposit early',
];

export function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

export function randomMobile(rand: () => number): string {
  const first = pick(['6', '7', '8', '9'], rand);
  let rest = '';
  for (let i = 0; i < 9; i++) rest += Math.floor(rand() * 10);
  return `${first}${rest}`;
}

export function maskAadhaar(rand: () => number): string {
  let last = '';
  for (let i = 0; i < 4; i++) last += Math.floor(rand() * 10);
  return `XXXX-XXXX-${last}`;
}

export function panNumber(rand: () => number): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let p = '';
  for (let i = 0; i < 5; i++) p += letters[Math.floor(rand() * 26)];
  for (let i = 0; i < 4; i++) p += Math.floor(rand() * 10);
  p += letters[Math.floor(rand() * 26)];
  return p;
}
