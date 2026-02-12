'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { History, Search, Filter, Clock, User, Target } from 'lucide-react';

interface AuditLog {
    _id: string;
    action: string;
    performedBy: string;
    targetUser?: string;
    timestamp: string;
}

export default function AuditLogsPage() {
    const { user, token } = useAuth();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const response = await axios.get('http://localhost:5000/audit', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setLogs(response.data);
            } catch (err) {
                console.error('Failed to fetch audit logs');
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchLogs();
    }, [token]);

    if (user?.role !== 'ADMIN') return <div className="p-8 text-red-600">Access Denied: Admin only.</div>;
    if (loading) return <div className="p-8 text-center text-slate-500">Loading system audits...</div>;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">System Audit Logs</h1>
                <p className="text-slate-500">Track all sensitive actions across the platform</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold flex items-center space-x-2">
                        <History className="text-blue-600" size={20} />
                        <span>Activity Feed</span>
                    </h2>
                    <div className="flex items-center space-x-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search logs..."
                                className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-500 text-sm uppercase">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Timestamp</th>
                                <th className="px-6 py-4 font-semibold">Action</th>
                                <th className="px-6 py-4 font-semibold">Performed By</th>
                                <th className="px-6 py-4 font-semibold">Target User</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {logs.map((log) => (
                                <tr key={log._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-2 text-slate-600 text-sm">
                                            <Clock size={14} />
                                            <span>{new Date(log.timestamp).toLocaleString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${log.action === 'LOGIN' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 italic text-slate-700">
                                        <div className="flex items-center space-x-2">
                                            <User size={14} className="text-slate-400" />
                                            <span>{log.performedBy}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">
                                        {log.targetUser ? (
                                            <div className="flex items-center space-x-2">
                                                <Target size={14} className="text-slate-400" />
                                                <span>{log.targetUser}</span>
                                            </div>
                                        ) : '-'}
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                                        No activity recorded yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
