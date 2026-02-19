
import React, { useState } from 'react';
import { EmergencyContact } from '../types';

interface SetupViewProps {
  initialContacts: EmergencyContact[];
  onSave: (contacts: EmergencyContact[]) => void;
  onCancel: () => void;
}

const SetupView: React.FC<SetupViewProps> = ({ initialContacts, onSave, onCancel }) => {
  const [contacts, setContacts] = useState<EmergencyContact[]>(initialContacts);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRelation, setNewRelation] = useState('Family');

  const addContact = () => {
    if (newName && newPhone) {
      const newContact: EmergencyContact = {
        id: Math.random().toString(36).substr(2, 9),
        name: newName,
        phone: newPhone,
        relation: newRelation
      };
      setContacts([...contacts, newContact]);
      setNewName('');
      setNewPhone('');
    }
  };

  const removeContact = (id: string) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">Emergency Settings</h2>
        <p className="text-gray-500">Configure who should be notified when you trigger an SOS.</p>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-gray-700">Add New Contact</h3>
        <div className="grid grid-cols-1 gap-3">
          <input 
            type="text" 
            placeholder="Full Name" 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
          <div className="flex gap-2">
            <input 
              type="tel" 
              placeholder="Phone Number" 
              className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
              value={newPhone}
              onChange={e => setNewPhone(e.target.value)}
            />
            <select 
              className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none"
              value={newRelation}
              onChange={e => setNewRelation(e.target.value)}
            >
              <option>Family</option>
              <option>Friend</option>
              <option>Neighbor</option>
              <option>Other</option>
            </select>
          </div>
          <button 
            onClick={addContact}
            className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-black transition-colors"
          >
            Add to List
          </button>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t">
        <h3 className="font-semibold text-gray-700">Your Contacts ({contacts.length})</h3>
        <div className="space-y-3">
          {contacts.map(c => (
            <div key={c.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
              <div>
                <p className="font-bold">{c.name}</p>
                <p className="text-sm text-gray-500">{c.phone} • {c.relation}</p>
              </div>
              <button 
                onClick={() => removeContact(c.id)}
                className="text-red-500 p-2 hover:bg-red-50 rounded-full"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
          {contacts.length === 0 && <p className="text-center text-gray-400 py-4 italic">No contacts added yet.</p>}
        </div>
      </div>

      <div className="flex gap-3 pt-6">
        <button 
          onClick={onCancel}
          className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-300 transition-colors"
        >
          Cancel
        </button>
        <button 
          onClick={() => onSave(contacts)}
          className="flex-1 bg-red-600 text-white py-4 rounded-2xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-colors"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default SetupView;
