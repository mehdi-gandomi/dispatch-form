import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Phone, MessageSquare, Heart, Clock, MessageCircle, CheckCircle, Radio } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';

const calculateETA = (baseLocation, incidentLocation) => {
    if (!baseLocation || !incidentLocation) return 0;
    const distance = Math.sqrt(
      Math.pow(baseLocation.latitude - incidentLocation.latitude, 2) +
      Math.pow(baseLocation.longitude - incidentLocation.longitude, 2)
    ) * 111;
    return Math.round(distance * 1.5);
};

const getBaseTypeLabel = (type) => ({
    intercity: 'بین شهری',
    mountain: 'کوهستان',
    coastal: 'ساحلی',
    urban: 'شهری'
}[type] || type);

export default function BasesTab({ bases, selectedBases, onSelectBase, incidentLocation }) {
  const [filterType, setFilterType] = useState('all');

  const handleBaseSelect = (baseId) => {
    const newSelection = selectedBases.includes(baseId)
      ? selectedBases.filter(id => id !== baseId)
      : [...selectedBases, baseId];
    onSelectBase(newSelection);
  };

  const filteredBases = bases.filter(base => filterType === 'all' || base.base_type === filterType);
  
  const statusSummary = bases.reduce((acc, base) => {
    if (base.status === 'ready') acc.ready++;
    if (base.status === 'on_mission') acc.on_mission++;
    return acc;
  }, { ready: 0, on_mission: 0, adjacent: 0 });

  return (
    <div className="h-full flex flex-col p-4 space-y-4" dir="rtl">
      <div className="grid grid-cols-2 gap-2">
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="bg-gray-100 border-0">
            <SelectValue placeholder="فیلتر بر اساس نوع پایگاه" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه انواع</SelectItem>
            <SelectItem value="intercity">بین شهری</SelectItem>
            <SelectItem value="mountain">کوهستان</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="bg-gray-100 border-0">
            <SelectValue placeholder="محدوده جغرافیایی" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه مناطق</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="p-4 bg-red-50 border-red-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-primary">جمعیت هلال احمر</h3>
            <p className="text-xs text-primary/70">سازمان امداد و نجات</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-secondary/10 p-2 rounded-lg">
            <div className="font-bold text-base text-secondary">{statusSummary.ready}</div>
            <div className="text-xs text-secondary/70">آماده</div>
          </div>
          <div className="bg-yellow-100 p-2 rounded-lg">
            <div className="font-bold text-base text-yellow-800">{statusSummary.on_mission}</div>
            <div className="text-xs text-yellow-600">در مأموریت</div>
          </div>
          <div className="bg-purple-100 p-2 rounded-lg">
            <div className="font-bold text-base text-purple-800">{statusSummary.adjacent}</div>
            <div className="text-xs text-purple-600">استان مجاور</div>
          </div>
        </div>
      </Card>
      
      <div className="flex-1 overflow-y-auto space-y-3">
        {filteredBases.map((base) => {
          const isSelected = selectedBases.includes(base.id);
          return (
            <Card 
              key={base.id} 
              className="p-3 bg-white border border-gray-200 hover:shadow-sm transition-all"
            >
              <div className="space-y-2">
                {/* Header with checkbox, name and status */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox 
                      checked={isSelected}
                      onCheckedChange={() => handleBaseSelect(base.id)}
                      className="w-5 h-5"
                    />
                    <div>
                      <h4 className="font-bold text-sm">{base.name}</h4>
                      <p className="text-xs text-gray-500">کد: {base.operational_code}</p>
                    </div>
                  </div>
                  <Badge className={`text-xs px-2 py-0.5 ${base.status === 'ready' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {base.status === 'ready' ? 'آماده' : 'در مأموریت'}
                  </Badge>
                </div>

                {/* Base details */}
                <div className="mr-11 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">نوع: {getBaseTypeLabel(base.base_type)}</span>
                    <span className="text-gray-600">شعبه: فیروزکوه</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">افراد شیفت: {base.personnel_count?.available || 0} نفر</span>
                    <span className="text-gray-600">ETA: {calculateETA(base.location, incidentLocation)} دقیقه</span>
                  </div>
                </div>

                {/* Specializations */}
                <div className="mr-11 flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-xs border-blue-300 text-blue-600 px-2 py-0.5">
                    تخصص: امداد جاده‌ای
                  </Badge>
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    خودرو امداد
                  </Badge>
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    آمبولانس
                  </Badge>
                </div>

                {/* Equipment */}
                <div className="mr-11 flex flex-wrap gap-1">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">تجهیزات نجات</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">خودرو امداد</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">آمبولانس</span>
                </div>

                {/* Mission status */}
                {base.status === 'ready' ? (
                  <div className="mr-11 flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="w-3 h-3" />
                    <span>آخرین مأموریت: 1 ساعت پیش</span>
                  </div>
                ) : (
                  <div className="mr-11 flex items-center gap-2 text-sm text-yellow-600">
                    <Clock className="w-3 h-3" />
                    <span>در حال انجام مأموریت: 2 ساعت و 30 دقیقه</span>
                  </div>
                )}

                {/* Communication buttons and VHF code */}
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    <Button 
                      size="icon" 
                      className="w-6 h-6 bg-secondary hover:bg-secondary/90 p-0"
                    >
                      <Phone className="w-3 h-3 text-secondary-foreground" />
                    </Button>
                    <Button 
                      size="icon" 
                      className="w-6 h-6 bg-blue-500 hover:bg-blue-600 p-0"
                    >
                      <MessageSquare className="w-3 h-3 text-white" />
                    </Button>
                    <Button 
                      size="icon" 
                      className="w-6 h-6 bg-purple-500 hover:bg-purple-600 p-0"
                    >
                      <MessageCircle className="w-3 h-3 text-white" />
                    </Button>
                    <Button 
                      size="icon" 
                      className="w-6 h-6 bg-orange-500 hover:bg-orange-600 p-0"
                    >
                      <Radio className="w-3 h-3 text-white" />
                    </Button>
                  </div>
                  <span className="text-xs text-gray-400">نجات {base.contact_info?.vhf_code || '187'}</span>
                </div>

                {/* Mission button - only show for selected bases */}
                {isSelected && (
                  <Button 
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-7 text-xs font-semibold shadow-md"
                    onClick={() => document.querySelector('header button[class*="bg-primary"]').click()}
                  >
                    ارجاع مأموریت
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}