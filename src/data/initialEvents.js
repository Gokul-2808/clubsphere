
function addDays(days) {
  const date = new Date()

  date.setDate(date.getDate() + days)

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export const initialEvents = [
  {
    id: 'EVT-1001',
    title: 'AI & Future Technology Summit',
    category: 'Technology',
    description:
      'Explore artificial intelligence, machine learning and emerging technologies through expert talks and interactive sessions.',
    date: addDays(7),
    time: '10:00 AM',
    venue: 'Main Auditorium',
    capacity: 200,
    registrations: 85,
    deadline: addDays(5),
    status: 'Published',
    posterUrl: '',
    organizer: 'Technical Club',
  },
  {
    id: 'EVT-1002',
    title: 'Startup Innovation Challenge',
    category: 'Entrepreneurship',
    description:
      'Present innovative startup ideas, interact with mentors and learn how to turn ideas into impactful ventures.',
    date: addDays(14),
    time: '09:30 AM',
    venue: 'Innovation Centre',
    capacity: 100,
    registrations: 42,
    deadline: addDays(11),
    status: 'Published',
    posterUrl: '',
    organizer: 'Entrepreneurship Club',
  },
  {
    id: 'EVT-1003',
    title: 'Creative Design Workshop',
    category: 'Creative',
    description:
      'A hands-on creative workshop covering visual design, design thinking and digital creativity.',
    date: addDays(21),
    time: '02:00 PM',
    venue: 'Design Studio',
    capacity: 60,
    registrations: 0,
    deadline: addDays(18),
    status: 'Draft',
    posterUrl: '',
    organizer: 'Creative Club',
  },
  {
    id: 'EVT-1004',
    title: 'Campus Sports Meet',
    category: 'Sports',
    description:
      'Participate in exciting sports activities and team competitions with students from different departments.',
    date: addDays(30),
    time: '08:00 AM',
    venue: 'College Sports Ground',
    capacity: 150,
    registrations: 25,
    deadline: addDays(27),
    status: 'Published',
    posterUrl: '',
    organizer: 'Sports Club',
  },
]
