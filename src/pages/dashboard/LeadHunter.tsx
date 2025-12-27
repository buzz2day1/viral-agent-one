import { motion } from 'framer-motion';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Mail,
  Phone,
  Building2,
  Filter,
  Download,
  Plus,
  Send,
  MoreHorizontal,
  ExternalLink,
  MessageSquare,
  CheckCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { leadsApi } from '@/lib/api';
import { toast } from 'sonner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const LeadHunter = () => {
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const queryClient = useQueryClient();

  // Fetch leads
  const { data: leads, isLoading: leadsLoading, error: leadsError } = useQuery({
    queryKey: ['leads', statusFilter],
    queryFn: () => leadsApi.getLeads(statusFilter ? { status: statusFilter } : undefined),
  });

  // Generate mock leads mutation
  const generateLeadsMutation = useMutation({
    mutationFn: leadsApi.generateMockLeads,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      toast.success('Mock leads generated successfully');
    },
    onError: () => {
      toast.error('Failed to generate leads');
    },
  });

  // Automate outreach mutation
  const outreachMutation = useMutation({
    mutationFn: leadsApi.automateOutreach,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      toast.success(data.message);
    },
    onError: () => {
      toast.error('Failed to send outreach');
    },
  });

  const toggleLead = (id: string) => {
    setSelectedLeads(prev =>
      prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (!leads) return;
    if (selectedLeads.length === leads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(leads.map(l => l.id));
    }
  };

  const handleOutreach = (leadId: string) => {
    outreachMutation.mutate(leadId);
  };

  const handleBulkOutreach = () => {
    selectedLeads.forEach(leadId => {
      outreachMutation.mutate(leadId);
    });
    setSelectedLeads([]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'qualified':
        return 'bg-primary/20 text-primary neon-glow';
      case 'contacted':
        return 'bg-blue-500/20 text-blue-400';
      case 'converted':
        return 'bg-green-500/20 text-green-400';
      case 'lost':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-syne font-bold text-2xl md:text-3xl text-foreground mb-2">
            Lead Hunter
          </h1>
          <p className="text-muted-foreground">
            Autonomous B2B prospecting and outreach automation
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-glass py-2 px-4 flex items-center gap-2">
            <Download size={18} />
            <span>Export</span>
          </button>
          <button className="btn-neon py-2 px-4 flex items-center gap-2">
            <Plus size={18} />
            <span>Add Lead</span>
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { label: 'Total Leads', value: '1,847', icon: Users, change: '+127 this week' },
          { label: 'Emails Sent', value: '3,421', icon: Mail, change: '+456 today' },
          { label: 'Response Rate', value: '24.3%', icon: MessageSquare, change: '+3.2%' },
          { label: 'Conversions', value: '156', icon: CheckCircle, change: '+12 today' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass-card p-6 group hover:neon-border transition-all duration-500"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <stat.icon size={24} className="text-primary" />
              </div>
              <div>
                <p className="text-2xl font-syne font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-xs text-primary mt-1">{stat.change}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Bulk Actions */}
      {selectedLeads.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4 neon-border flex items-center justify-between"
        >
          <p className="text-sm text-foreground">
            <span className="font-bold text-primary">{selectedLeads.length}</span> leads selected
          </p>
          <div className="flex items-center gap-3">
            <button className="btn-glass py-2 px-4 flex items-center gap-2 text-sm">
              <Mail size={16} />
              <span>Email All</span>
            </button>
            <button
              onClick={handleBulkOutreach}
              disabled={outreachMutation.isPending}
              className="btn-neon py-2 px-4 flex items-center gap-2 text-sm disabled:opacity-50"
            >
              {outreachMutation.isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
              <span>Automate Outreach</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Leads Table */}
      <motion.div variants={itemVariants} className="glass-card overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h3 className="font-syne font-semibold text-lg text-foreground">Lead Database</h3>
          <button className="text-muted-foreground hover:text-foreground flex items-center gap-2 glass px-3 py-2 rounded-xl">
            <Filter size={18} />
            <span className="text-sm">Filter</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left py-4 px-6">
                  <input
                    type="checkbox"
                    checked={leads ? selectedLeads.length === leads.length : false}
                    onChange={selectAll}
                    className="w-4 h-4 rounded border-border bg-transparent accent-primary"
                  />
                </th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Lead</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Company</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Contact</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Score</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leadsLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 size={20} className="animate-spin text-primary" />
                      <span className="text-muted-foreground">Loading leads...</span>
                    </div>
                  </td>
                </tr>
              ) : leadsError ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="text-red-400">
                      <p>Failed to load leads</p>
                      <p className="text-sm text-red-300 mt-1">
                        {leadsError instanceof Error ? leadsError.message : 'Unknown error'}
                      </p>
                      <button
                        onClick={() => window.location.reload()}
                        className="text-sm text-primary hover:underline mt-2"
                      >
                        Try again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : leads && leads.length > 0 ? (
                leads.map((lead, index) => (
                  <motion.tr
                    key={lead.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${
                      selectedLeads.includes(lead.id) ? 'bg-primary/5' : ''
                    }`}
                  >
                    <td className="py-4 px-6">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={() => toggleLead(lead.id)}
                        className="w-4 h-4 rounded border-border bg-transparent accent-primary"
                      />
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center neon-glow">
                          <span className="text-primary font-semibold text-sm">
                            {lead.name ? lead.name.split(' ').map(n => n[0]).join('').toUpperCase() : '?'}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium text-foreground">{lead.name}</span>
                          <p className="text-xs text-muted-foreground">
                            {lead.source} • {lead.last_contacted ? new Date(lead.last_contacted).toLocaleDateString() : 'Never contacted'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <Building2 size={14} className="text-muted-foreground" />
                        <span className="text-muted-foreground">{lead.company}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <Mail size={12} />
                          <span className="select-text lead-data">{lead.email}</span>
                        </p>
                        {lead.phone && (
                          <p className="text-xs text-muted-foreground flex items-center gap-2">
                            <Phone size={12} />
                            <span className="select-text lead-data">{lead.phone}</span>
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${lead.lead_score}%` }}
                            transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                            className="h-full bg-gradient-to-r from-primary to-primary/50 rounded-full"
                          />
                        </div>
                        <span className="text-sm font-bold text-primary">{lead.lead_score}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                        {getStatusText(lead.status)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOutreach(lead.id)}
                          disabled={outreachMutation.isPending}
                          className="w-8 h-8 glass rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                        >
                          {outreachMutation.isPending ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Send size={14} />
                          )}
                        </button>
                        <button className="w-8 h-8 glass rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                          <ExternalLink size={14} />
                        </button>
                        <button className="w-8 h-8 glass rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                          <MoreHorizontal size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="text-muted-foreground">
                      <p>No leads found</p>
                      <button
                        onClick={() => generateLeadsMutation.mutate()}
                        disabled={generateLeadsMutation.isPending}
                        className="text-primary hover:underline mt-2"
                      >
                        {generateLeadsMutation.isPending ? 'Generating...' : 'Generate sample leads'}
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default LeadHunter;
