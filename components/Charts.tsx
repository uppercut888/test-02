import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, Cell } from 'recharts';
import { ClusteredBA, ClusterDefinition } from '../types';

interface ChartProps {
  data: ClusteredBA[];
  clusters: ClusterDefinition[];
}

export const ClusterScatter: React.FC<ChartProps> = ({ data, clusters }) => {
  return (
    <div className="w-full h-[400px] bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700">
      <h3 className="text-lg font-semibold mb-4 text-slate-200">การกระจายตัว (Total Amount vs Transaction Count)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis 
            type="number" 
            dataKey="transactionCount" 
            name="Count" 
            stroke="#94a3b8" 
            label={{ value: 'จำนวนธุรกรรม', position: 'insideBottomRight', offset: -10, fill: '#94a3b8' }}
          />
          <YAxis 
            type="number" 
            dataKey="totalAmount" 
            name="Amount" 
            stroke="#94a3b8" 
            label={{ value: 'ยอดรวม', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
          />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }}
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
            formatter={(value: any, name: any) => [value.toLocaleString(), name]}
          />
          <Legend />
          {clusters.map((cluster) => (
            <Scatter
              key={cluster.id}
              name={cluster.name}
              data={data.filter(d => d.clusterId === cluster.id)}
              fill={cluster.color}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ClusterBar: React.FC<ChartProps> = ({ data, clusters }) => {
  const barData = clusters.map(c => ({
    name: c.name,
    count: data.filter(d => d.clusterId === c.id).length,
    color: c.color
  }));

  return (
    <div className="w-full h-[400px] bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700">
      <h3 className="text-lg font-semibold mb-4 text-slate-200">จำนวน BA ในแต่ละกลุ่ม</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={barData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
            cursor={{fill: '#334155', opacity: 0.2}}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {barData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
