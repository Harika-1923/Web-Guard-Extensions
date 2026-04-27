import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = ({ dailyStats }) => {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h2 className="text-3xl font-extrabold mb-8">Daily Privacy Report</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-indigo-500">
          <h3 className="text-gray-400 text-sm uppercase font-bold tracking-wider">Browsing Activity</h3>
          <p className="text-4xl font-black mt-2">{dailyStats.visits} Sites Analyzed</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-red-500">
          <h3 className="text-gray-400 text-sm uppercase font-bold tracking-wider">Risky Domains</h3>
          <p className="text-4xl font-black mt-2">{dailyStats.riskySites} Detected</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-lg h-80">
        <h3 className="font-bold text-gray-700 mb-4">Security Score Trend (Last 7 Days)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dailyStats.history}>
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Line type="monotone" dataKey="avgScore" stroke="#4f46e5" strokeWidth={3} dot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};