'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LogOut, Users, ShieldAlert, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();

    if (!user) return null;

    return (
        <nav className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-lg">
            <div className="flex items-center space-x-6">
                <Link href="/dashboard" className="text-xl font-bold flex items-center space-x-2 mr-6 text-blue-400">
                    <ShieldAlert size={24} />
                    <span>AdminTool</span>
                </Link>

                <Link href="/dashboard" className="flex items-center space-x-2 hover:text-blue-400 transition-colors">
                    <Users size={18} />
                    <span>Users</span>
                </Link>

                {user.role === 'ADMIN' && (
                    <Link href="/audit" className="flex items-center space-x-2 hover:text-blue-400 transition-colors">
                        <LayoutDashboard size={18} />
                        <span>Audit Logs</span>
                    </Link>
                )}
            </div>

            <div className="flex items-center space-x-4">
                <span className="text-sm bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                    {user.username} ({user.role})
                </span>
                <button
                    onClick={logout}
                    className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                    <LogOut size={16} />
                    <span>Logout</span>
                </button>
            </div>
        </nav>
    );
}
