// Hearthhold seed data: the household's own figures for October and November 2026.
// Every dashboard number is derived from these rows, so the totals always agree
// with the ledger. Amounts are US dollars; dates are ISO calendar dates.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2e6f5e', limit: 1450 },
  { id: 'groceries', name: 'Groceries', color: '#7a9a3d', limit: 650 },
  { id: 'utilities', name: 'Utilities', color: '#3d7ea6', limit: 280 },
  { id: 'transport', name: 'Transport', color: '#b07d2b', limit: 320 },
  { id: 'dining', name: 'Dining Out', color: '#c65d3b', limit: 180 },
  { id: 'entertainment', name: 'Entertainment', color: '#8a6fb8', limit: 150 },
  { id: 'health', name: 'Health', color: '#4a9a8a', limit: 200 },
  { id: 'clothing', name: 'Clothing', color: '#a66a8a', limit: 120 },
  { id: 'household', name: 'Household', color: '#6b7f99', limit: 300 },
  { id: 'personal', name: 'Personal', color: '#9a8a5e', limit: 150 },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// November 2026: income $6,970.00, spending $3,623.67.
export const NOVEMBER_TRANSACTIONS = [
  { id: 'n01', date: '2026-11-01', desc: 'Monthly rent — Maple Court Apt 4B', category: 'housing', type: 'expense', amount: 1450.0 },
  { id: 'n02', date: '2026-11-02', desc: 'Gas — Shell, Route 9', category: 'transport', type: 'expense', amount: 42.1 },
  { id: 'n03', date: '2026-11-02', desc: 'Cleaning supplies — Target', category: 'household', type: 'expense', amount: 24.6 },
  { id: 'n04', date: '2026-11-03', desc: 'Weekly shop — FreshMart', category: 'groceries', type: 'expense', amount: 86.2 },
  { id: 'n05', date: '2026-11-04', desc: 'Dinner — Bella Italia', category: 'dining', type: 'expense', amount: 48.6 },
  { id: 'n06', date: '2026-11-05', desc: 'Metro pass — November', category: 'transport', type: 'expense', amount: 85.0 },
  { id: 'n07', date: '2026-11-05', desc: 'Pharmacy — prescriptions', category: 'health', type: 'expense', amount: 42.3 },
  { id: 'n08', date: '2026-11-06', desc: 'Paycheck — Northwind Studio', category: 'income', type: 'income', amount: 2485.0 },
  { id: 'n09', date: '2026-11-06', desc: 'Movie night — two tickets', category: 'entertainment', type: 'expense', amount: 34.0 },
  { id: 'n10', date: '2026-11-07', desc: 'Weekly shop — Green Grocer', category: 'groceries', type: 'expense', amount: 74.55 },
  { id: 'n11', date: '2026-11-07', desc: 'Haircut — Main Street Barbers', category: 'personal', type: 'expense', amount: 35.0 },
  { id: 'n12', date: '2026-11-08', desc: 'City Electric — November bill', category: 'utilities', type: 'expense', amount: 132.4 },
  { id: 'n13', date: '2026-11-08', desc: 'Lunch with Sam — Corner Cafe', category: 'dining', type: 'expense', amount: 22.4 },
  { id: 'n14', date: '2026-11-09', desc: 'Gas — Shell, Route 9', category: 'transport', type: 'expense', amount: 38.45 },
  { id: 'n15', date: '2026-11-09', desc: 'Winter jacket — Old Navy', category: 'clothing', type: 'expense', amount: 68.0 },
  { id: 'n16', date: '2026-11-10', desc: 'Weekly shop — FreshMart', category: 'groceries', type: 'expense', amount: 92.3 },
  { id: 'n17', date: '2026-11-10', desc: 'State tax refund', category: 'income', type: 'income', amount: 350.0 },
  { id: 'n18', date: '2026-11-10', desc: 'Hardware store — shelf brackets', category: 'household', type: 'expense', amount: 86.4 },
  { id: 'n19', date: '2026-11-12', desc: 'Fiber internet — November', category: 'utilities', type: 'expense', amount: 79.99 },
  { id: 'n20', date: '2026-11-12', desc: 'Dentist copay — six-month check', category: 'health', type: 'expense', amount: 85.0 },
  { id: 'n21', date: '2026-11-13', desc: 'Sushi night — Kaito', category: 'dining', type: 'expense', amount: 56.75 },
  { id: 'n22', date: '2026-11-13', desc: 'Skincare — drugstore', category: 'personal', type: 'expense', amount: 42.06 },
  { id: 'n23', date: '2026-11-14', desc: 'Bulk shop — Costco', category: 'groceries', type: 'expense', amount: 148.9 },
  { id: 'n24', date: '2026-11-14', desc: 'Freelance — logo package, Brightside', category: 'income', type: 'income', amount: 1400.0 },
  { id: 'n25', date: '2026-11-14', desc: 'Board game night — snacks & game', category: 'entertainment', type: 'expense', amount: 18.25 },
  { id: 'n26', date: '2026-11-16', desc: 'Rideshare — airport run', category: 'transport', type: 'expense', amount: 24.6 },
  { id: 'n27', date: '2026-11-16', desc: 'Socks & basics — Uniqlo', category: 'clothing', type: 'expense', amount: 30.75 },
  { id: 'n28', date: '2026-11-17', desc: 'Coffee & brunch — Sunday', category: 'dining', type: 'expense', amount: 31.25 },
  { id: 'n29', date: '2026-11-17', desc: 'New floor lamp — IKEA', category: 'household', type: 'expense', amount: 74.85 },
  { id: 'n30', date: '2026-11-18', desc: 'Weekly shop — Green Grocer', category: 'groceries', type: 'expense', amount: 68.45 },
  { id: 'n31', date: '2026-11-18', desc: 'Sold the old road bike', category: 'income', type: 'income', amount: 200.0 },
  { id: 'n32', date: '2026-11-19', desc: 'Gas — Shell, Route 9', category: 'transport', type: 'expense', amount: 45.2 },
  { id: 'n33', date: '2026-11-19', desc: 'Concert tickets — The Hollows', category: 'entertainment', type: 'expense', amount: 68.9 },
  { id: 'n34', date: '2026-11-20', desc: 'Paycheck — Northwind Studio', category: 'income', type: 'income', amount: 2485.0 },
  { id: 'n35', date: '2026-11-20', desc: 'Vitamins & supplements', category: 'health', type: 'expense', amount: 29.11 },
  { id: 'n36', date: '2026-11-21', desc: 'Weekly shop — FreshMart', category: 'groceries', type: 'expense', amount: 81.1 },
  { id: 'n37', date: '2026-11-21', desc: 'Paperback — "The Salt Road"', category: 'personal', type: 'expense', amount: 18.0 },
  { id: 'n38', date: '2026-11-22', desc: 'Takeout Thai — Pad See Ew x2', category: 'dining', type: 'expense', amount: 46.15 },
  { id: 'n39', date: '2026-11-23', desc: 'Parking — downtown garage', category: 'transport', type: 'expense', amount: 18.0 },
  { id: 'n40', date: '2026-11-24', desc: 'Propane refill — grill tank', category: 'utilities', type: 'expense', amount: 28.5 },
  { id: 'n41', date: '2026-11-24', desc: 'Towels & linen — Target', category: 'household', type: 'expense', amount: 48.47 },
  { id: 'n42', date: '2026-11-25', desc: 'Thanksgiving groceries — FreshMart', category: 'groceries', type: 'expense', amount: 60.9 },
  { id: 'n43', date: '2026-11-25', desc: 'Savings interest — credit union', category: 'income', type: 'income', amount: 50.0 },
  { id: 'n44', date: '2026-11-25', desc: 'Birthday gift for Mom', category: 'personal', type: 'expense', amount: 30.0 },
  { id: 'n45', date: '2026-11-26', desc: 'Gas — Shell, Route 9', category: 'transport', type: 'expense', amount: 34.2 },
  { id: 'n46', date: '2026-11-26', desc: 'Batteries & light bulbs', category: 'household', type: 'expense', amount: 30.0 },
  { id: 'n47', date: '2026-11-26', desc: 'Farmers market — vegetables', category: 'groceries', type: 'expense', amount: 32.0 },
  { id: 'n48', date: '2026-11-24', desc: 'Gym — monthly membership', category: 'health', type: 'expense', amount: 29.99 },
];

// A transaction belongs to a month by its calendar date: "2026-11-14" -> "2026-11".
export function monthOf(txn) {
  return txn.date.slice(0, 7);
}

// October 2026: income $6,420.00, spending $3,415.20.
export const OCTOBER_TRANSACTIONS = [
  { id: 'o01', date: '2026-10-01', desc: 'Monthly rent — Maple Court Apt 4B', category: 'housing', type: 'expense', amount: 1450.0 },
  { id: 'o02', date: '2026-10-02', desc: 'Paycheck — Northwind Studio', category: 'income', type: 'income', amount: 2420.0 },
  { id: 'o03', date: '2026-10-03', desc: 'Gas — Shell, Route 9', category: 'transport', type: 'expense', amount: 40.25 },
  { id: 'o04', date: '2026-10-04', desc: 'Weekly shop — FreshMart', category: 'groceries', type: 'expense', amount: 88.1 },
  { id: 'o05', date: '2026-10-05', desc: 'Cleaning & laundry — Target', category: 'household', type: 'expense', amount: 52.4 },
  { id: 'o06', date: '2026-10-06', desc: 'Metro pass — October', category: 'transport', type: 'expense', amount: 85.0 },
  { id: 'o07', date: '2026-10-07', desc: 'Dinner — Taco Barn', category: 'dining', type: 'expense', amount: 42.3 },
  { id: 'o08', date: '2026-10-08', desc: 'Pharmacy — allergy meds', category: 'health', type: 'expense', amount: 36.75 },
  { id: 'o09', date: '2026-10-09', desc: 'City Electric — October bill', category: 'utilities', type: 'expense', amount: 128.6 },
  { id: 'o10', date: '2026-10-09', desc: 'State tax refund (part 1)', category: 'income', type: 'income', amount: 300.0 },
  { id: 'o11', date: '2026-10-10', desc: 'Movie night — two tickets', category: 'entertainment', type: 'expense', amount: 28.0 },
  { id: 'o12', date: '2026-10-11', desc: 'Weekly shop — Green Grocer', category: 'groceries', type: 'expense', amount: 76.4 },
  { id: 'o13', date: '2026-10-12', desc: 'Fiber internet — October', category: 'utilities', type: 'expense', amount: 79.99 },
  { id: 'o14', date: '2026-10-12', desc: 'Haircut — Main Street Barbers', category: 'personal', type: 'expense', amount: 35.0 },
  { id: 'o15', date: '2026-10-13', desc: 'Freelance — menu design, Cafe Luna', category: 'income', type: 'income', amount: 1100.0 },
  { id: 'o16', date: '2026-10-14', desc: 'Running shoes — sale', category: 'clothing', type: 'expense', amount: 74.99 },
  { id: 'o17', date: '2026-10-15', desc: 'Lunch — Pho House', category: 'dining', type: 'expense', amount: 38.9 },
  { id: 'o18', date: '2026-10-16', desc: 'Paycheck — Northwind Studio', category: 'income', type: 'income', amount: 2420.0 },
  { id: 'o19', date: '2026-10-17', desc: 'Gas — Shell, Route 9', category: 'transport', type: 'expense', amount: 36.8 },
  { id: 'o20', date: '2026-10-18', desc: 'Weekly shop — FreshMart', category: 'groceries', type: 'expense', amount: 95.25 },
  { id: 'o21', date: '2026-10-19', desc: 'Gym — monthly membership', category: 'health', type: 'expense', amount: 29.99 },
  { id: 'o22', date: '2026-10-20', desc: 'Storage bins & hooks — IKEA', category: 'household', type: 'expense', amount: 63.15 },
  { id: 'o23', date: '2026-10-21', desc: 'Dinner — Olive Garden', category: 'dining', type: 'expense', amount: 51.2 },
  { id: 'o24', date: '2026-10-21', desc: 'Sold the old armchair', category: 'income', type: 'income', amount: 135.0 },
  { id: 'o25', date: '2026-10-22', desc: 'Concert — local jazz night', category: 'entertainment', type: 'expense', amount: 55.0 },
  { id: 'o26', date: '2026-10-24', desc: 'Rideshare — downtown', category: 'transport', type: 'expense', amount: 19.5 },
  { id: 'o27', date: '2026-10-25', desc: 'Weekly shop — Green Grocer', category: 'groceries', type: 'expense', amount: 71.8 },
  { id: 'o28', date: '2026-10-25', desc: 'Savings interest — credit union', category: 'income', type: 'income', amount: 45.0 },
  { id: 'o29', date: '2026-10-26', desc: 'Gift — anniversary card & flowers', category: 'personal', type: 'expense', amount: 28.5 },
  { id: 'o30', date: '2026-10-28', desc: 'Takeout pizza — Friday night', category: 'dining', type: 'expense', amount: 27.45 },
  { id: 'o31', date: '2026-10-30', desc: 'Car repair — brakes & rotors', category: 'transport', type: 'expense', amount: 679.88 },
];

// Eight recurring bills. Paid ones already appear as November transactions;
// the three unpaid ones ($48.75 + $65.00 + $21.75 = $135.50) are still to pay.
export const BILLS = [
  { id: 'b1', name: 'Rent — Maple Court Apt 4B', amount: 1450.0, day: 1, paid: true, category: 'housing' },
  { id: 'b2', name: 'City Electric', amount: 132.4, day: 8, paid: true, category: 'utilities' },
  { id: 'b3', name: 'Fiber internet', amount: 79.99, day: 12, paid: true, category: 'utilities' },
  { id: 'b4', name: 'Water utility', amount: 48.75, day: 15, paid: false, category: 'utilities' },
  { id: 'b5', name: 'Mobile phone plan', amount: 65.0, day: 18, paid: false, category: 'utilities' },
  { id: 'b6', name: 'Streaming bundle', amount: 21.75, day: 21, paid: false, category: 'entertainment' },
  { id: 'b7', name: 'Gym membership', amount: 29.99, day: 24, paid: true, category: 'health' },
  { id: 'b8', name: 'Car insurance', amount: 118.0, day: 27, paid: true, category: 'transport' },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials', target: 5000, saved: 4250 },
  { id: 'g2', name: 'Bali vacation', note: 'Two weeks in Ubud, March 2027', target: 1800, saved: 1800 },
  { id: 'g3', name: 'New laptop', note: 'Replace the 2019 machine', target: 1200, saved: 640 },
  { id: 'g4', name: 'Home deposit', note: 'A place of our own one day', target: 20000, saved: 7350 },
];

// June–September monthly totals; October and November are derived live
// from the ledgers above so the chart can never disagree with them.
export const EARLIER_MONTHS = [
  { month: 'Jun', label: 'June 2026', income: 6300, spent: 3210 },
  { month: 'Jul', label: 'July 2026', income: 6450, spent: 3380 },
  { month: 'Aug', label: 'August 2026', income: 6520, spent: 3295 },
  { month: 'Sep', label: 'September 2026', income: 6610, spent: 3540 },
];

export const CURRENT_MONTH = { year: 2026, month: 11, label: 'November 2026', days: 30, today: 26 };
