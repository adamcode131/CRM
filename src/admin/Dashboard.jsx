import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Inline editable component for status
const EditableStatus = ({ lead, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState(lead.status || 'NOT_CONTACTED');
  const [loading, setLoading] = useState(false);

  const statusOptions = [
    'NOT_CONTACTED',
    'UNREACHED',
    'CONFIRMED',
    'NOT_INTERESTED',
    'CALL_BACK_LATER',
    'MEETING_CLOSED'
  ];

  const statusColors = {
    'NOT_CONTACTED': 'bg-yellow-100 text-yellow-800',
    'UNREACHED': 'bg-orange-100 text-orange-800',
    'CONFIRMED': 'bg-green-100 text-green-800',
    'NOT_INTERESTED': 'bg-red-100 text-red-800',
    'CALL_BACK_LATER': 'bg-blue-100 text-blue-800',
    'MEETING_CLOSED': 'bg-purple-100 text-purple-800'
  };

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axios.put(`http://localhost:8000/api/leads/${lead.id}/update-status`, {
        status: status
      });
      
      if (response.data.success) {
        onUpdate({ ...lead, status: status });
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setStatus(lead.status);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="relative">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full p-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
          autoFocus
        >
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <div className="flex space-x-2 mt-1">
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={handleCancel}
            disabled={loading}
            className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <span
      onDoubleClick={handleDoubleClick}
      className={`px-2 py-1 text-xs rounded cursor-pointer hover:opacity-80 ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}
      title="Double-click to edit"
    >
      {status ? status.replace(/_/g, ' ') : 'Unknown'}
    </span>
  );
};

// Inline editable component for assigned_to
const EditableAssignedTo = ({ lead, agents, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [assignedTo, setAssignedTo] = useState(lead.assigned_to || '');
  const [assignedToId, setAssignedToId] = useState(lead.assigned_to_id || '');
  const [loading, setLoading] = useState(false);

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axios.put(`http://localhost:8000/api/leads/${lead.id}/update-assigned-to`, {
        assigned_to: assignedTo,
        assigned_to_id: assignedToId
      });
      
      if (response.data.success) {
        onUpdate({ 
          ...lead, 
          assigned_to: assignedTo,
          assigned_to_id: assignedToId 
        });
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating assigned to:', error);
      alert('Failed to update assignment');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setAssignedTo(lead.assigned_to || '');
    setAssignedToId(lead.assigned_to_id || '');
    setIsEditing(false);
  };

  const handleAgentSelect = (e) => {
    const selectedAgentId = e.target.value;
    const selectedAgent = agents.find(agent => agent.id.toString() === selectedAgentId);
    
    if (selectedAgent) {
      setAssignedTo(selectedAgent.name);
      setAssignedToId(selectedAgent.id);
    } else {
      setAssignedTo('');
      setAssignedToId('');
    }
  };

  if (isEditing) {
    return (
      <div className="relative">
        <select
          value={assignedToId || ''}
          onChange={handleAgentSelect}
          className="w-full p-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
          autoFocus
        >
          <option value="">Unassigned</option>
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name} ({agent.email}) - {agent.role}
            </option>
          ))}
        </select>
        <div className="flex space-x-2 mt-1">
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={handleCancel}
            disabled={loading}
            className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <span
      onDoubleClick={handleDoubleClick}
      className={`px-2 py-1 text-xs rounded cursor-pointer hover:opacity-80 ${
        assignedTo 
          ? 'bg-green-100 text-green-800' 
          : 'bg-gray-100 text-gray-800'
      }`}
      title="Double-click to edit"
    >
      {assignedTo || 'Unassigned'}
    </span>
  );
};

// Main dashboard component
const DashboardHome = ({ leads = [], showAssignmentMode, onSelectLead, selectedLeads, agents, updateLead }) => (
  <div className="p-4">
    <h2 className="text-xl font-medium text-gray-800 mb-4">Leads Overview</h2>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-white p-4 border border-gray-200 rounded">
        <p className="text-sm text-gray-600">Total Leads</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{leads.length}</p>
      </div>
      <div className="bg-white p-4 border border-gray-200 rounded">
        <p className="text-sm text-gray-600">Not Contacted</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">
          {leads.filter(lead => lead.status === 'NOT_CONTACTED').length}
        </p>
      </div>
      <div className="bg-white p-4 border border-gray-200 rounded">
        <p className="text-sm text-gray-600">Unassigned Leads</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">
          {leads.filter(lead => !lead.assigned_to).length}
        </p>
      </div>
      <div className="bg-white p-4 border border-gray-200 rounded">
        <p className="text-sm text-gray-600">Unique Sources</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">
          {[...new Set(leads.map(lead => lead.source).filter(Boolean))].length}
        </p>
      </div>
    </div>
    
    <div className="bg-white p-4 border border-gray-200 rounded">
      <h3 className="font-medium text-gray-700 mb-3">Recent Leads</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {/* Add checkbox column if in assignment mode */}
              {showAssignmentMode && (
                <th className="p-3 text-left text-xs font-medium text-gray-500">
                  Select
                </th>
              )}
              <th className="p-3 text-left text-xs font-medium text-gray-500">Name</th>
              <th className="p-3 text-left text-xs font-medium text-gray-500">Email</th>
              <th className="p-3 text-left text-xs font-medium text-gray-500">Source</th>
              <th className="p-3 text-left text-xs font-medium text-gray-500">Status</th>
              <th className="p-3 text-left text-xs font-medium text-gray-500">Assigned To</th>
            </tr>
          </thead>
          <tbody>
            {leads.slice(0, 5).map((lead, index) => (
              <tr key={index} className="border-t border-gray-100 hover:bg-gray-50">
                {/* Checkbox for selection in assignment mode */}
                {showAssignmentMode && (
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedLeads.includes(lead.id)}
                      onChange={(e) => onSelectLead(lead.id, e.target.checked)}
                      className="h-4 w-4 text-blue-600 rounded"
                    />
                  </td>
                )}
                <td className="p-3 text-sm">{lead.full_name}</td>
                <td className="p-3 text-sm text-gray-600">{lead.email}</td>
                <td className="p-3 text-sm">{lead.source}</td>
                <td className="p-3">
                  <EditableStatus 
                    lead={lead} 
                    onUpdate={updateLead}
                  />
                </td>
                <td className="p-3 text-sm">
                  <EditableAssignedTo 
                    lead={lead}
                    agents={agents}
                    onUpdate={updateLead}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

// Component to display leads by source
const LeadsBySource = ({ 
  leads = [], 
  sourceName, 
  showAssignmentMode, 
  onSelectLead, 
  selectedLeads,
  agents,
  updateLead
}) => {
  const filteredLeads = leads.filter(lead => lead.source === sourceName);
  
  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-medium text-gray-800">Leads from {sourceName}</h2>
        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
          {filteredLeads.length} leads
        </span>
      </div>
      
      <div className="bg-white border border-gray-200 rounded overflow-hidden">
        {filteredLeads.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No leads found from this source
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {/* Add checkbox column if in assignment mode */}
                {showAssignmentMode && (
                  <th className="p-3 text-left text-xs font-medium text-gray-500">
                    <input type="checkbox" className="h-4 w-4" />
                  </th>
                )}
                <th className="p-3 text-left text-xs font-medium text-gray-500">Name</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Email</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Phone</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Plan</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Status</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Assigned To</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead, index) => (
                <tr key={index} className="border-t border-gray-100 hover:bg-gray-50">
                  {/* Checkbox for selection in assignment mode */}
                  {showAssignmentMode && (
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={(e) => onSelectLead(lead.id, e.target.checked)}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                    </td>
                  )}
                  <td className="p-3 text-sm">{lead.full_name}</td>
                  <td className="p-3 text-sm text-gray-600">{lead.email}</td>
                  <td className="p-3 text-sm">{lead.phone || '-'}</td>
                  <td className="p-3 text-sm">{lead.plan || '-'}</td>
                  <td className="p-3">
                    <EditableStatus 
                      lead={lead} 
                      onUpdate={updateLead}
                    />
                  </td>
                  <td className="p-3 text-sm">
                    <EditableAssignedTo 
                      lead={lead}
                      agents={agents}
                      onUpdate={updateLead}
                    />
                  </td>
                  <td className="p-3 text-sm text-gray-500">
                    {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const LeadAssignmentPanel = ({ 
  selectedLeads, 
  agents, 
  onAssignLeads, 
  onCancelAssignment,
  assignmentLoading 
}) => {
  const [selectedAgent, setSelectedAgent] = useState('');
  
  const handleAssign = () => {
    if (selectedAgent && selectedLeads.length > 0) {
      onAssignLeads(selectedLeads, selectedAgent);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Assign Leads to Agent
          </h3>
          
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">
              {selectedLeads.length} lead{selectedLeads.length !== 1 ? 's' : ''} selected
            </p>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Agent
            </label>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              disabled={assignmentLoading}
            >
              <option value="">Choose an agent...</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name} ({agent.email}) - Role: {agent.role}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={onCancelAssignment}
              disabled={assignmentLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              onClick={handleAssign}
              disabled={!selectedAgent || selectedLeads.length === 0 || assignmentLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {assignmentLoading ? 'Assigning...' : 'Assign Leads'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// New component for Unassigned Leads view
const UnassignedLeads = ({ 
  leads = [], 
  showAssignmentMode, 
  onSelectLead, 
  selectedLeads,
  onAssignButtonClick,
  agents,
  updateLead
}) => {
  // Filter for unassigned leads
  const unassignedLeads = leads.filter(lead => !lead.assigned_to);
  
  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-medium text-gray-800">Unassigned Leads</h2>
          <p className="text-sm text-gray-600 mt-1">
            {unassignedLeads.length} unassigned lead{unassignedLeads.length !== 1 ? 's' : ''}
          </p>
        </div>
        {unassignedLeads.length > 0 && !showAssignmentMode && (
          <button
            onClick={onAssignButtonClick}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
          >
            Assign Leads
          </button>
        )}
        {showAssignmentMode && (
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-600">
              {selectedLeads.length} selected
            </span>
            <button
              onClick={onAssignButtonClick}
              disabled={selectedLeads.length === 0}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
            >
              Assign Selected ({selectedLeads.length})
            </button>
          </div>
        )}
      </div>
      
      <div className="bg-white border border-gray-200 rounded overflow-hidden">
        {unassignedLeads.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            All leads are assigned! 🎉
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {/* Checkbox column */}
                <th className="p-3 text-left text-xs font-medium text-gray-500">
                  {showAssignmentMode && (
                    <input type="checkbox" className="h-4 w-4" />
                  )}
                </th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Name</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Email</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Phone</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Source</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Status</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Assigned To</th>
                <th className="p-3 text-left text-xs font-medium text-gray-500">Created</th>
              </tr>
            </thead>
            <tbody>
              {unassignedLeads.map((lead, index) => (
                <tr key={index} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="p-3">
                    {showAssignmentMode && (
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={(e) => onSelectLead(lead.id, e.target.checked)}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                    )}
                  </td>
                  <td className="p-3 text-sm">{lead.full_name}</td>
                  <td className="p-3 text-sm text-gray-600">{lead.email}</td>
                  <td className="p-3 text-sm">{lead.phone || '-'}</td>
                  <td className="p-3 text-sm">{lead.source}</td>
                  <td className="p-3">
                    <EditableStatus 
                      lead={lead} 
                      onUpdate={updateLead}
                    />
                  </td>
                  <td className="p-3 text-sm">
                    <EditableAssignedTo 
                      lead={lead}
                      agents={agents}
                      onUpdate={updateLead}
                    />
                  </td>
                  <td className="p-3 text-sm text-gray-500">
                    {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Sidebar item component
const SidebarItem = ({ label, count, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full text-left p-3 rounded text-sm flex justify-between items-center ${
      isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
    }`}
  >
    <span>{label}</span>
    {count > 0 && (
      <span className={`px-2 py-1 text-xs rounded ${
        isActive ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
      }`}>
        {count}
      </span>
    )}
  </button>
);

export default function Dashboard() {
  const navigate = useNavigate();
  
  // State for leads data and UI
  const [activeComponent, setActiveComponent] = useState('dashboard');
  const [selectedSource, setSelectedSource] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for lead assignment functionality
  const [showAssignmentMode, setShowAssignmentMode] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [showAssignmentPanel, setShowAssignmentPanel] = useState(false);
  const [agents, setAgents] = useState([]);
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  
  // Fetch leads from your Laravel API
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/allleads');
        
        if (Array.isArray(response.data)) {
          setLeads(response.data);
        } else {
          console.error('API response is not an array:', response.data);
          setLeads([]);
        }
      } catch (err) {
        setError('Failed to fetch leads. Please check your API connection.');
        console.error('Error fetching leads:', err);
        setLeads([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeads();
  }, []);
  
  // Updated useEffect for fetching agents:
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        // Fetch agents from your Laravel API
        const response = await axios.get('http://localhost:8000/api/agents');
        if (Array.isArray(response.data)) {
          setAgents(response.data);
        }
      } catch (err) {
        console.error('Error fetching agents:', err);
        // Fallback mock data if API fails
        setAgents([
          { id: 1, name: 'John Doe', email: 'john@example.com', role: 'agent' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'agent' },
          { id: 3, name: 'Bob Wilson', email: 'bob@example.com', role: 'agent' },
        ]);
      }
    };
    
    fetchAgents();
  }, []);
  
  // Function to update a single lead in state
  const updateLead = (updatedLead) => {
    setLeads(prevLeads => 
      prevLeads.map(lead => 
        lead.id === updatedLead.id ? updatedLead : lead
      )
    );
  };
  
  // Get unique sources from leads
  const sources = leads && Array.isArray(leads) 
    ? [...new Set(leads.map(lead => lead.source).filter(Boolean))].sort()
    : [];
  
  // Handle lead selection/deselection
  const handleSelectLead = (leadId, isSelected) => {
    if (isSelected) {
      setSelectedLeads([...selectedLeads, leadId]);
    } else {
      setSelectedLeads(selectedLeads.filter(id => id !== leadId));
    }
  };
  
  // Handle source selection
  const handleSourceClick = (source) => {
    setSelectedSource(source);
    setActiveComponent(`source-${source}`);
    setShowAssignmentMode(false);
    setSelectedLeads([]);
  };
  
  // Handle main menu item click
  const handleMenuItemClick = (itemId) => {
    setActiveComponent(itemId);
    setSelectedSource(null);
    setShowAssignmentMode(itemId === 'unassigned');
    setSelectedLeads([]);
  };
  
  // Handle assign button click
  const handleAssignButtonClick = () => {
    if (!showAssignmentMode) {
      // Enter assignment mode
      setShowAssignmentMode(true);
    } else {
      // Open assignment panel
      if (selectedLeads.length > 0) {
        setShowAssignmentPanel(true);
      }
    }
  };
  
  const handleAssignLeads = async (leadIds, agentId) => {
    setAssignmentLoading(true);
    try {
      // Call your Laravel API to assign leads
      const response = await axios.post('http://localhost:8000/api/leads/assign', {
        lead_ids: leadIds,
        agent_id: agentId
      });
      
      if (response.data.success) {
        // Find the selected agent to display their name
        const selectedAgent = agents.find(agent => agent.id === parseInt(agentId));
        
        // Update local state - show agent name instead of ID
        const updatedLeads = leads.map(lead => {
          if (leadIds.includes(lead.id)) {
            return {
              ...lead,
              assigned_to: selectedAgent ? selectedAgent.name : 'Agent',
              assigned_to_id: agentId,
              assigned_at: new Date().toISOString()
            };
          }
          return lead;
        });
        
        setLeads(updatedLeads);
        setSelectedLeads([]);
        setShowAssignmentPanel(false);
        setShowAssignmentMode(false);
        alert('Leads assigned successfully!');
      }
    } catch (err) {
      console.error('Error assigning leads:', err);
      alert('Failed to assign leads. Please try again.');
    } finally {
      setAssignmentLoading(false);
    }
  };
  
  // Cancel assignment process
  const handleCancelAssignment = () => {
    setShowAssignmentPanel(false);
    if (selectedLeads.length === 0) {
      setShowAssignmentMode(false);
    }
  };
  
  // Menu items for sidebar
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { 
      id: 'unassigned', 
      label: 'Unassigned Leads',
      count: leads.filter(lead => !lead.assigned_to).length
    },
  ];
  
  const handleNewUser = () => {
    navigate('/admin/newuser');
  };
  
  const handleLogout = () => {
    console.log('Logging out');
    // Add your logout logic here
  };
  
  // Render active component
  const renderActiveComponent = () => {
    if (loading) {
      return (
        <div className="p-4">
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-500">Loading leads...</div>
          </div>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="p-4">
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded">
            <p className="font-medium">Error</p>
            <p>{error}</p>
            <p className="text-sm mt-2">Please check if your Laravel server is running.</p>
          </div>
        </div>
      );
    }
    
    if (activeComponent === 'dashboard') {
      return (
        <DashboardHome 
          leads={leads} 
          showAssignmentMode={showAssignmentMode}
          onSelectLead={handleSelectLead}
          selectedLeads={selectedLeads}
          agents={agents}
          updateLead={updateLead}
        />
      );
    }
    
    if (activeComponent === 'unassigned') {
      return (
        <UnassignedLeads 
          leads={leads}
          showAssignmentMode={showAssignmentMode}
          onSelectLead={handleSelectLead}
          selectedLeads={selectedLeads}
          onAssignButtonClick={handleAssignButtonClick}
          agents={agents}
          updateLead={updateLead}
        />
      );
    }
    
    if (activeComponent.startsWith('source-') && selectedSource) {
      return (
        <LeadsBySource 
          leads={leads} 
          sourceName={selectedSource}
          showAssignmentMode={showAssignmentMode}
          onSelectLead={handleSelectLead}
          selectedLeads={selectedLeads}
          agents={agents}
          updateLead={updateLead}
        />
      );
    }
    
    return (
      <DashboardHome 
        leads={leads} 
        showAssignmentMode={showAssignmentMode}
        onSelectLead={handleSelectLead}
        selectedLeads={selectedLeads}
        agents={agents}
        updateLead={updateLead}
      />
    );
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-medium text-gray-900">Leads CRM test</h1>
          <div className="flex items-center space-x-4">
            <div className="text-sm">
              <div className="font-medium text-gray-900">Admin</div>
              <div className="text-gray-500">admin@example.com</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex">
        {/* Side Panel */}
        <div className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-5rem)] overflow-y-auto">
          <div className="p-4">
            {/* Main Menu */}
            <nav className="space-y-1 mb-6">
              {menuItems.map((item) => (
                <SidebarItem
                  key={item.id}
                  label={item.label}
                  count={item.count || 0}
                  isActive={activeComponent === item.id}
                  onClick={() => handleMenuItemClick(item.id)}
                />
              ))}
            </nav>
            
            {/* Sources Section */}
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Lead Sources
              </h3>
              <div className="space-y-1">
                {sources.length === 0 && !loading ? (
                  <div className="text-sm text-gray-500 p-2">No sources found</div>
                ) : (
                  sources.map((source) => {
                    const count = leads.filter(lead => lead.source === source).length;
                    const isActive = activeComponent === `source-${source}`;
                    return (
                      <SidebarItem
                        key={source}
                        label={source}
                        count={count}
                        isActive={isActive}
                        onClick={() => handleSourceClick(source)}
                      />
                    );
                  })
                )}
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="space-y-3">
              <button 
                onClick={handleNewUser}
                className="w-full p-3 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
              >
                + New User
              </button>
              <button className="w-full p-3 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50">
                Upcoming Meetings
              </button>
              <button 
                onClick={handleLogout}
                className="w-full p-3 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50 mt-6"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="flex-1">
          {renderActiveComponent()}
          
          {/* Assignment Panel Modal */}
          {showAssignmentPanel && (
            <LeadAssignmentPanel
              selectedLeads={selectedLeads}
              agents={agents}
              onAssignLeads={handleAssignLeads}
              onCancelAssignment={handleCancelAssignment}
              assignmentLoading={assignmentLoading}
            />
          )}
          
          {/* Footer */}
          <div className="p-4 border-t border-gray-200 mt-6">
            <p className="text-center text-sm text-gray-500">
              © {new Date().getFullYear()} Leads CRM System
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}