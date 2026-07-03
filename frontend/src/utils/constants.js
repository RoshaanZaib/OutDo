export const COLUMNS = [
  { id: 'todo', title: 'To Do', color: '#6B7E8C' }, // soft slate OutDo
  { id: 'inprogress', title: 'In Progress', color: '#4E7285' }, // deep cabin blue
  { id: 'review', title: 'Review', color: '#9B8C7A' }, // warm nordic sand
  { id: 'done', title: 'Done', color: '#3A5A4A' } // deep pine/sage
];

export const TAG_COLORS = {
  'Feature': { bg: '#E4EBEC', text: '#3E5C61' }, // OutDo
  'Bug': { bg: '#F7E6E2', text: '#8B483B' }, // terracotta red
  'Design': { bg: '#F2EBE1', text: '#7C674F' }, // sand birch
  'Deploy': { bg: '#E3EDE8', text: '#2E5040' }, // forest sage
  'Code': { bg: '#E5ECF2', text: '#3F5A6B' } // cool lake
};

export const PRIORITY_COLORS = {
  'high': { bg: '#F9EBE8', text: '#8E3F30', label: 'High' },
  'medium': { bg: '#F7EFE1', text: '#81683E', label: 'Medium' },
  'low': { bg: '#E9EEF0', text: '#435D6C', label: 'Low' }
};


export const API_BASE_URL = '/api';
