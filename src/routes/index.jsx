import React, { useMemo, useState, useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Search, Eye } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const INCIDENT_TYPES = [
  { value: 'all', label: 'همه نوع‌ها' },
  { value: 'medical', label: '🚑 اورژانس پزشکی' },
  { value: 'fire', label: '🔥 آتش‌سوزی' },
  { value: 'traffic', label: '🚗 تصادف رانندگی' },
  { value: 'crime', label: '🚔 جرم در حال وقوع' },
  { value: 'hazmat', label: '☢️ مواد خطرناک' },
  { value: 'disaster', label: '🌪️ بلایای طبیعی' },
  { value: 'other', label: '❓ سایر موارد' },
];

const PRIORITIES = [
  { value: 'all', label: 'همه اولویت‌ها' },
  { value: 'P1', label: 'P1 - تهدید کننده حیات' },
  { value: 'P2', label: 'P2 - اولویت بالا' },
  { value: 'P3', label: 'P3 - اولویت متوسط' },
  { value: 'P4', label: 'P4 - اولویت پایین' },
  { value: 'P5', label: 'P5 - صرفاً اطلاع‌رسانی' },
];

const PROVINCES = [
  { value: 'all', label: 'همه استان‌ها' },
  { value: 'تهران', label: 'تهران' },
  { value: 'البرز', label: 'البرز' },
];

const CITIES_BY_PROVINCE = {
  'تهران': ['تهران', 'فیروزکوه', 'ری'],
  'البرز': ['کرج', 'طالقان'],
};

function buildMockIncidents() {
  const now = Date.now();
  return [
    {
      id: '70708',
      incident_id: '70708',
      title: 'تصادف چند وسیله نقلیه',
      description: 'برخورد زنجیره‌ای سه خودرو در محور فیروزکوه',
      incident_type: 'traffic',
      priority: 'P2',
      status: 'in_progress',
      location: {
        latitude: 35.761557,
        longitude: 52.892990,
        address: 'کیلومتر 46 محور سمنان به فیروزکوه',
        city: 'فیروزکوه',
        province: 'تهران'
      },
      time_reported: new Date(now - 29 * 60 * 1000 - 46 * 1000).toISOString(),
    },
    {
      id: '70910',
      incident_id: '70910',
      title: 'گزارش آتش‌سوزی ساختمان مسکونی',
      description: 'دود غلیظ از طبقه سوم مشاهده می‌شود',
      incident_type: 'fire',
      priority: 'P1',
      status: 'reported',
      location: {
        latitude: 35.84,
        longitude: 51.45,
        address: 'خیابان انقلاب، کوچه بهار',
        city: 'تهران',
        province: 'تهران'
      },
      time_reported: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '70955',
      incident_id: '70955',
      title: 'نشت مواد شیمیایی در کارگاه',
      description: 'بوی تند و علائم سوزش چشم گزارش شده است',
      incident_type: 'hazmat',
      priority: 'P3',
      status: 'resolved',
      location: {
        latitude: 35.84,
        longitude: 51.18,
        address: 'بلوار امام خمینی',
        city: 'کرج',
        province: 'البرز'
      },
      time_reported: new Date(now - 26 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '70980',
      incident_id: '70980',
      title: 'زلزله خفیف گزارش شد',
      description: 'گزارش لرزش کوتاه بدون خسارت عمده',
      incident_type: 'disaster',
      priority: 'P5',
      status: 'reported',
      location: {
        latitude: 35.7,
        longitude: 51.4,
        address: 'ناحیه شهریار',
        city: 'تهران',
        province: 'تهران'
      },
      time_reported: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '71001',
      incident_id: '71001',
      title: 'مصدومیت ورزشی در پارک',
      description: 'پیچ‌خوردگی شدید مچ پا هنگام دویدن',
      incident_type: 'medical',
      priority: 'P4',
      status: 'in_progress',
      location: {
        latitude: 35.76,
        longitude: 51.3,
        address: 'پارک ملت',
        city: 'تهران',
        province: 'تهران'
      },
      time_reported: new Date(now - 40 * 60 * 1000).toISOString(),
    }
  ];
}

export default function IncidentsListPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [province, setProvince] = useState('all');
  const [city, setCity] = useState('all');
  const [priority, setPriority] = useState('all');
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    setIncidents(buildMockIncidents());
  }, []);

  const cities = useMemo(() => {
    if (province === 'all') return [];
    return CITIES_BY_PROVINCE[province] || [];
  }, [province]);

  const filtered = useMemo(() => {
    return incidents.filter((i) => {
      if (type !== 'all' && i.incident_type !== type) return false;
      if (province !== 'all' && i.location.province !== province) return false;
      if (city !== 'all' && i.location.city !== city) return false;
      if (priority !== 'all' && i.priority !== priority) return false;
      if (query && !(`${i.title} ${i.description} ${i.location.address}`.includes(query))) return false;
      return true;
    });
  }, [incidents, type, province, city, priority, query]);

  const metrics = useMemo(() => {
    const total = filtered.length;
    const critical = filtered.filter(i => i.priority === 'P1').length;
    const inProgress = filtered.filter(i => i.status === 'in_progress').length;
    const today = filtered.filter(i => (Date.now() - new Date(i.time_reported).getTime()) < 24*60*60*1000).length;
    return { total, critical, inProgress, today };
  }, [filtered]);

  const pieData = useMemo(() => {
    const counts = {};
    filtered.forEach(i => { counts[i.incident_type] = (counts[i.incident_type] || 0) + 1; });
    return Object.entries(counts).map(([type, count]) => ({ name: INCIDENT_TYPES.find(t => t.value === type)?.label || type, value: count }));
  }, [filtered]);

  const barData = useMemo(() => {
    const byProvince = {};
    filtered.forEach(i => { byProvince[i.location.province] = (byProvince[i.location.province] || 0) + 1; });
    return Object.entries(byProvince).map(([province, count]) => ({ province, count }));
  }, [filtered]);

  const COLORS = ['#6366F1','#F59E0B','#EF4444','#10B981','#3B82F6','#8B5CF6','#14B8A6'];

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col" dir="rtl">
      <header className="bg-white/90 backdrop-blur shadow-lg px-4 py-3 border-b border-gray-100">
        <h1 className="font-extrabold text-2xl tracking-tight text-gray-800">فهرست حوادث</h1>
      </header>
      <div className="p-4 space-y-4">
        <div className="bg-white rounded-xl shadow-lg p-3 border border-gray-100 flex flex-wrap items-center gap-3">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="h-10 min-w-[180px] bg-white shadow-md border-gray-200 hover:shadow-lg transition-shadow duration-200 text-gray-900">
              <SelectValue placeholder="نوع حادثه" />
            </SelectTrigger>
            <SelectContent>
              {INCIDENT_TYPES.map(t => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="h-10 min-w-[170px] bg-white shadow-md border-gray-200 hover:shadow-lg transition-shadow duration-200 text-gray-900">
              <SelectValue placeholder="اولویت" />
            </SelectTrigger>
            <SelectContent>
              {PRIORITIES.map(p => (
                <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={province} onValueChange={(v) => { setProvince(v); setCity('all'); }}>
            <SelectTrigger className="h-10 min-w-[150px] bg-white shadow-md border-gray-200 hover:shadow-lg transition-shadow duration-200 text-gray-900">
              <SelectValue placeholder="استان" />
            </SelectTrigger>
            <SelectContent>
              {PROVINCES.map(p => (
                <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={city} onValueChange={setCity} disabled={province === 'all'}>
            <SelectTrigger className="h-10 min-w-[150px] disabled:opacity-70 bg-white shadow-md border-gray-200 hover:shadow-lg transition-shadow duration-200 text-gray-900">
              <SelectValue placeholder="شهر" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همه شهرها</SelectItem>
              {cities.map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            <Input className="h-10 bg-white shadow-md border-gray-200 hover:shadow-lg transition-shadow duration-200 text-gray-900" placeholder="جستجو در عنوان/شرح/آدرس" value={query} onChange={(e) => setQuery(e.target.value)} />
            <Search className="w-4 h-4 text-gray-500 rtl:order-first" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100 hover:shadow-xl transition-shadow duration-200">
            <div className="text-xs text-gray-500">کل حوادث</div>
            <div className="text-2xl font-bold mt-1">{metrics.total}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100 hover:shadow-xl transition-shadow duration-200">
            <div className="text-xs text-gray-500">بحرانی (P1)</div>
            <div className="text-2xl font-bold mt-1 text-red-600">{metrics.critical}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100 hover:shadow-xl transition-shadow duration-200">
            <div className="text-xs text-gray-500">در حال رسیدگی</div>
            <div className="text-2xl font-bold mt-1 text-indigo-600">{metrics.inProgress}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100 hover:shadow-xl transition-shadow duration-200">
            <div className="text-xs text-gray-500">آمار ۲۴ ساعت اخیر</div>
            <div className="text-2xl font-bold mt-1 text-emerald-600">{metrics.today}</div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-right font-medium">عنوان</th>
                <th className="px-4 py-3 text-right font-medium">نوع / اولویت</th>
                <th className="px-4 py-3 text-right font-medium">استان/شهر</th>
                <th className="px-4 py-3 text-right font-medium">نشانی</th>
                <th className="px-4 py-3 text-left font-medium">اقدام</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(i => (
                <tr key={i.id} className="border-b last:border-0 hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      <div>
                        <div className="font-medium">{i.title}</div>
                        <div className="text-xs text-gray-500 line-clamp-1">{i.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[11px]">
                        {INCIDENT_TYPES.find(t => t.value === i.incident_type)?.label || i.incident_type}
                      </Badge>
                      <Badge className={`text-[11px] ${i.priority === 'P1' ? 'bg-red-600 text-white' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                        {PRIORITIES.find(p => p.value === i.priority)?.label || i.priority}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">{i.location.province} / {i.location.city}</td>
                  <td className="px-4 py-3 text-gray-600">{i.location.address}</td>
                  <td className="px-4 py-3 text-left rtl:text-right">
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow-md transition-shadow duration-200" onClick={() => navigate({ to: `/dispatch/${i.id}` })}>
                      <Eye className="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2" /> مشاهده
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">موردی یافت نشد</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100 h-72 hover:shadow-xl transition-shadow duration-200">
            <div className="font-medium mb-2">توزیع نوع حادثه</div>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} innerRadius={40} paddingAngle={4}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100 h-72 hover:shadow-xl transition-shadow duration-200">
            <div className="font-medium mb-2">حوادث بر اساس استان</div>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="province" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#16a34a" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

       
      </div>
    </div>
  );
}

export const Route = createFileRoute('/')({
  component: IncidentsListPage,
});
