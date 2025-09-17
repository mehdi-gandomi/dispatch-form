import React, { useEffect, useState } from 'react';
import { createFileRoute, useParams } from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Minus, Plus, Send } from 'lucide-react';
import IncidentMap from '@/components/map/IncidentMap';
import BasesTab from '@/components/sidebar/BasesTab';
import VolunteersTab from '@/components/sidebar/VolunteersTab';
import IncidentDetailsTab from '@/components/sidebar/IncidentDetailsTab';
import DispatchModal from '@/components/modals/DispatchModal';

function buildMockIncidentById(id) {
  const base = {
    id: '70708',
    incident_id: '70708',
    title: 'تصادف جاده‌ای',
    description: 'انحراف از جاده و برخورد با گاردریل پژو پارس',
    incident_type: 'road_accident',
    priority: 'medium',
    status: 'in_progress',
    location: {
      latitude: 35.761557,
      longitude: 52.892990,
      address: 'کیلومتر 46 محور سمنان به فیروزکوه',
      city: 'فیروزکوه',
      province: 'تهران'
    },
    operator_name: 'مهدی اکبری',
    operator_code: 'OPR-1403-745',
    casualties: 2,
    time_reported: new Date(Date.now() - 29 * 60 * 1000 - 46 * 1000).toISOString(),
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString()
  };
  if (id === '70708') return base;
  return {
    ...base,
    id,
    incident_id: id,
    title: 'حادثه ش模ک',
  };
}

export default function DispatchDetailPage() {
  const { id } = useParams({ from: '/dispatch/$id' });
  const [incident, setIncident] = useState(null);
  const [bases, setBases] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [operationalRadius, setOperationalRadius] = useState(50);
  const [activeTab, setActiveTab] = useState('details');
  const [selectedBases, setSelectedBases] = useState([]);
  const [selectedVolunteers, setSelectedVolunteers] = useState([]);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);

  useEffect(() => {
    setIncident(buildMockIncidentById(id));
    const mockBases = [
      { id: '646', operational_code: '646', name: 'پایگاه امین آباد', base_type: 'intercity', location: { latitude: 35.677372, longitude: 52.568068 }, status: 'ready', personnel_count: { available: 8 }, specialization: ['امداد جاده‌ای', 'تجهیزات نجات', 'آمبولانس'], last_mission_time: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
      { id: '655', operational_code: '655', name: 'پایگاه سرانزا', base_type: 'intercity', location: { latitude: 35.761558, longitude: 52.892990 }, status: 'on_mission', personnel_count: { available: 0 }, specialization: ['امداد جاده‌ای'], last_mission_time: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
      { id: '101', operational_code: '101', name: 'پایگاه کوهستان کلکچال', base_type: 'mountain', location: { latitude: 35.84, longitude: 51.45 }, status: 'ready', personnel_count: { available: 3 }, specialization: ['امداد کوهستان'], last_mission_time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
    ];
    const mockVolunteers = [
      { id: 'V-001', full_name: 'علی احمدی', rank: 'rescuer_level_1', team: 'کوهستان', status: 'available', photo_url: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68c9142ccc29726cf2927dab/d709bd36f_image.png', location: { latitude: 35.75, longitude: 52.87 } },
      { id: 'V-002', full_name: 'فاطمه رضایی', rank: 'rescue_assistant', team: 'شهری', status: 'available', photo_url: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68c9142ccc29726cf2927dab/7d49eaa47_image.png', location: { latitude: 35.78, longitude: 52.90 } },
      { id: 'V-003', full_name: 'حسن کریمی', rank: 'rescuer_level_2', team: 'جاده', status: 'off_duty', photo_url: null, location: { latitude: 35.77, longitude: 52.88 } },
    ];
    setBases(mockBases);
    setVolunteers(mockVolunteers);
  }, [id]);

  const handleDispatch = async (dispatchData) => {
    console.log('Dispatching Mission:', dispatchData);
    setIsDispatchModalOpen(false);
    setSelectedBases([]);
    setSelectedVolunteers([]);
  };

  const totalSelections = selectedBases.length + selectedVolunteers.length;

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col" dir="rtl">
      <header className="bg-white/90 backdrop-blur shadow-lg z-20 px-4 py-2 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-600 text-white font-bold text-lg shadow">۱۱۲</div>
          <div>
            <h1 className="font-bold text-base text-gray-800">سیستم مدیریت حوادث</h1>
            <p className="text-xs text-gray-500">حادثه: {incident?.incident_id}</p>
          </div>
        </div>

        <div className="text-center">
          <div className="text-xs text-gray-500">شعاع عملیاتی</div>
          <div className="flex items-center gap-2 mt-1 rtl:flex-row-reverse">
            <Button size="icon" variant="outline" className="h-8 w-8 border-gray-200 bg-white hover:bg-gray-50" onClick={() => setOperationalRadius(r => Math.max(10, r - 5))}><Minus className="h-4 w-4"/></Button>
            <Input className="w-24 text-center font-bold text-lg h-9 bg-white border-gray-200 text-gray-900" value={`${operationalRadius} کیلومتر`} readOnly />
            <Button size="icon" variant="outline" className="h-8 w-8 border-gray-200 bg-white hover:bg-gray-50" onClick={() => setOperationalRadius(r => Math.min(100, r + 5))}><Plus className="h-4 w-4"/></Button>
          </div>
        </div>

        <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white text-sm px-6 py-3 font-semibold shadow-lg hover:shadow-xl transition-shadow duration-200" onClick={() => setIsDispatchModalOpen(true)} disabled={totalSelections === 0}>
          <Send className="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2 rtl:rotate-180" /> ارسال ماموریت ({totalSelections})
        </Button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-[400px] bg-white border-l shadow flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3 p-1 m-2 bg-white rounded-xl shadow-lg border border-gray-100">
              <TabsTrigger value="details" className="data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-b-primary text-gray-600 rounded-lg text-xs font-medium transition-all duration-200">جزئیات حادثه</TabsTrigger>
              <TabsTrigger value="volunteers" className="data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-b-primary text-gray-600 rounded-lg text-xs font-medium transition-all duration-200">داوطلبان</TabsTrigger>
              <TabsTrigger value="bases" className="data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-b-primary text-gray-600 rounded-lg text-xs font-medium transition-all duration-200">پایگاه‌ها</TabsTrigger>
            </TabsList>
            <div className="flex-1 overflow-y-auto">
              <TabsContent value="details" className="m-0"><IncidentDetailsTab incident={incident} /></TabsContent>
              <TabsContent value="volunteers" className="m-0">
                <VolunteersTab volunteers={volunteers} selectedVolunteers={selectedVolunteers} onSelectVolunteer={setSelectedVolunteers} incidentLocation={incident?.location} />
              </TabsContent>
              <TabsContent value="bases" className="m-0">
                <BasesTab bases={bases} selectedBases={selectedBases} onSelectBase={setSelectedBases} incidentLocation={incident?.location} />
              </TabsContent>
            </div>
          </Tabs>
        </aside>

        <main className="flex-1 relative">
          <IncidentMap incident={incident} bases={bases} volunteers={volunteers} radius={operationalRadius} />
        </main>
      </div>

      <DispatchModal
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        onDispatch={handleDispatch}
        selectedBases={bases.filter(b => selectedBases.includes(b.id))}
        selectedVolunteers={volunteers.filter(v => selectedVolunteers.includes(v.id))}
        incidentLocation={incident?.location}
      />
    </div>
  );
}

export const Route = createFileRoute('/dispatch/$id')({
  component: DispatchDetailPage,
});
