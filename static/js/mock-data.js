// ALL DATA HERE IS DEMONSTRATION DATA. It is not from a real device or server.
export const DEMO_LABEL = 'Demo data — not from a real device';
const m = n => Date.now() - n * 60000;
export const children = [
  { id: 1, name: 'Aisha Bekova', dob: '2015-04-12', device: 'KT Watch W1', status: 'online', paired: true, battery: 78, lat: 42.8746, lng: 74.5698, accuracy: 12, updated: m(3), steps: 6420, distanceKm: 4.8, activeMin: 74, contacts: [{ name: 'Mom', phone: '+996 555 000 111' }, { name: 'Grandma', phone: '+996 555 000 222' }] },
  { id: 2, name: 'Timur Bekov', dob: '2012-09-03', device: 'KT Band B2', status: 'offline', paired: true, battery: 9, lat: 42.8821, lng: 74.5822, accuracy: 85, updated: m(95), steps: 3100, distanceKm: 2.2, activeMin: 31, contacts: [{ name: 'Dad', phone: '+996 555 000 333' }] },
  { id: 3, name: 'Amina Bekova', dob: '2019-01-20', device: '', status: 'unpaired', paired: false, battery: 0, lat: null, lng: null, accuracy: null, updated: null, steps: 0, distanceKm: 0, activeMin: 0, contacts: [] },
];
export const zones = [
  { id: 1, name: 'Home', address: 'Chui Ave 1, Bishkek', radius: 150, childId: 1, entry: true, exit: true, lat: 42.8746, lng: 74.5698 },
  { id: 2, name: 'School', address: 'Manas Ave 20, Bishkek', radius: 200, childId: 1, entry: true, exit: false, lat: 42.8790, lng: 74.5760 },
];
export const routePoints = (childId, daysAgo) => {
  if (childId !== 1 || daysAgo === 0) return [];
  return Array.from({ length: 8 }, (_, i) => ({ lat: 42.8746 + i * 0.0009 + daysAgo * 0.0002, lng: 74.5698 + i * 0.0012, time: `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}` }));
};
export const activityWeek = { days: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], steps: [5200,6100,4800,7300,6420,8900,3100], activeMin: [55,64,41,80,74,102,30] };
export const sleepWeek = [
  { day: 'Mon', bed: '21:15', wake: '06:50', hours: 9.6 }, { day: 'Tue', bed: '21:40', wake: '06:45', hours: 9.1 },
  { day: 'Wed', bed: '22:10', wake: '06:55', hours: 8.7 }, { day: 'Thu', bed: '21:30', wake: '06:50', hours: 9.3 },
  { day: 'Fri', bed: '22:30', wake: '07:10', hours: 8.7 }, { day: 'Sat', bed: '22:50', wake: '08:20', hours: 9.5 }, { day: 'Sun', bed: '21:20', wake: '06:40', hours: 9.3 },
];
export const messages = [
  { id: 1, name: 'Aisha', thread: [{ me: false, text: 'Hi Mom, I am at school!', time: '08:12', status: 'read' }, { me: true, text: 'Great, have a nice day!', time: '08:13', status: 'read' }] },
  { id: 2, name: 'Timur', thread: [{ me: false, text: 'Can I stay at Daniyar’s?', time: 'Yesterday', status: 'read' }] },
];
export const notifications = [
  { id: 1, type: 'SOS Alert', title: 'SIMULATED: SOS pressed by Timur', time: m(40), read: false },
  { id: 2, type: 'Safe Zone Alert', title: 'Aisha left Home', time: m(120), read: false },
  { id: 3, type: 'Device Disconnected', title: 'Timur’s device went offline', time: m(95), read: false },
  { id: 4, type: 'New Message', title: 'New message from Aisha', time: m(300), read: true },
  { id: 5, type: 'Activity Update', title: 'Aisha reached her step goal', time: m(1500), read: true },
  { id: 6, type: 'Location Update', title: 'Aisha arrived at School', time: m(2900), read: true },
];
export const sos = [{ id: 1, childId: 2, time: m(40), status: 'new', simulated: true, note: 'Simulated event for demonstration.' }];
export const admin = {
  stats: { users: 1284, parents: 902, children: 1511, devices: 1388 },
  growth: [120, 160, 190, 240, 310, 264],
  users: [{ id: 1, name: 'Malika A.', email: 'malika@example.com', role: 'Parent', status: 'active' }, { id: 2, name: 'Askar T.', email: 'askar@example.com', role: 'Parent', status: 'active' }, { id: 3, name: 'Demo Admin', email: 'admin@example.com', role: 'Admin', status: 'active' }, { id: 4, name: 'Nurzat K.', email: 'nurzat@example.com', role: 'Parent', status: 'suspended' }],
  tickets: [{ id: 101, subject: 'Cannot pair device', user: 'askar@example.com', status: 'open' }, { id: 102, subject: 'Change email', user: 'nurzat@example.com', status: 'closed' }],
};
