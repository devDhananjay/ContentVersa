"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Car, CheckSquare, ArrowRight, Fuel, MapPin, Plus, Train, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  COACH_LAYOUTS,
  estimateMetroFare,
  MAJOR_RAILWAY_STATIONS,
  METRO_NETWORKS,
} from "@/lib/travelverse/data";

type TabId = "roadtrip" | "railway" | "metro" | "vehicle" | "planner";

const PACKING_DEFAULTS = [
  "Government Photo ID (Aadhaar / DL / Passport)",
  "Train / Flight Tickets & Hotel Booking PDF",
  "Phone Charger & Power Bank",
  "UPI + Emergency Cash",
  "Basic First-Aid & Personal Medicines",
  "Water Bottle & Sunglasses",
];

export function TravelVerseWorkbench() {
  const [tab, setTab] = useState<TabId>("roadtrip");

  // 1. Road Trip Fuel, EV, Toll & Expense Splitter
  const [distanceKm, setDistanceKm] = useState(420);
  const [mileageKmpl, setMileageKmpl] = useState(16);
  const [petrolRate, setPetrolRate] = useState(102.12);
  const [dieselRate, setDieselRate] = useState(95.2);
  const [dieselMileage, setDieselMileage] = useState(20);
  const [evKwhPer100, setEvKwhPer100] = useState(14);
  const [evTariff, setEvTariff] = useState(12); // ₹/kWh
  const [tollPerKmEst, setTollPerKmEst] = useState(1.65);
  const [travelers, setTravelers] = useState(4);
  const [hotelFoodBudget, setHotelFoodBudget] = useState(6000);

  const petrolFuelCost = (distanceKm / Math.max(1, mileageKmpl)) * petrolRate;
  const dieselFuelCost = (distanceKm / Math.max(1, dieselMileage)) * dieselRate;
  const evChargeCost = (distanceKm / 100) * evKwhPer100 * evTariff;
  const estTollCost = distanceKm * tollPerKmEst;
  const totalTripBudget = petrolFuelCost + estTollCost + hotelFoodBudget;
  const perPersonCost = totalTripBudget / Math.max(1, travelers);

  // 2. Railway Station Search
  const [stationQ, setStationQ] = useState("");
  const matchingStations = useMemo(() => {
    const q = stationQ.trim().toLowerCase();
    if (!q) return MAJOR_RAILWAY_STATIONS.slice(0, 12);
    return MAJOR_RAILWAY_STATIONS.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.state.toLowerCase().includes(q),
    );
  }, [stationQ]);

  // 3. Metro Fare Estimator
  const [metroId, setMetroId] = useState("dmrc");
  const [metroKm, setMetroKm] = useState(14);
  const estMetroFare = useMemo(() => estimateMetroFare(metroId, metroKm), [metroId, metroKm]);
  const selectedMetro = METRO_NETWORKS.find((m) => m.id === metroId) ?? METRO_NETWORKS[0];

  // 4. Vehicle Age & Running Cost
  const [regYear, setRegYear] = useState(2020);
  const [annualKm, setAnnualKm] = useState(12000);
  const [annualMaint, setAnnualMaint] = useState(15000);
  const vehicleAge = Math.max(0, 2026 - regYear);
  const annualFuelCost = (annualKm / Math.max(1, mileageKmpl)) * petrolRate;
  const runningCostPerKm = (annualFuelCost + annualMaint) / Math.max(1, annualKm);

  // 5. Packing Checklist & Trip Itinerary
  const [packChecked, setPackChecked] = useState<Record<string, boolean>>({});
  const [itinerary, setItinerary] = useState<Array<{ day: string; plan: string }>>([
    { day: "Day 1", plan: "Morning highway departure, lunch stop & hotel check-in" },
  ]);
  const [newDay, setNewDay] = useState("Day 2");
  const [newPlan, setNewPlan] = useState("");

  useEffect(() => {
    try {
      const p = localStorage.getItem("cv_travel_packing_v1");
      if (p) setPackChecked(JSON.parse(p));
    } catch {
      // ignore
    }
  }, []);

  function togglePack(item: string) {
    setPackChecked((prev) => {
      const next = { ...prev, [item]: !prev[item] };
      try { localStorage.setItem("cv_travel_packing_v1", JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <nav aria-label="TravelVerse tools" className="flex flex-wrap gap-2">
        {(
          [
            ["roadtrip", "Road Trip, EV vs Fuel, Toll & Split"],
            ["railway", "Station Codes, Coach Layout & Live Links"],
            ["metro", "Metro Fare Estimator"],
            ["vehicle", "Vehicle Age, Running Cost & Challan"],
            ["planner", "Packing Checklist & Itinerary"],
          ] as Array<[TabId, string]>
        ).map(([id, label]) => (
          <Button key={id} type="button" size="sm" variant={tab === id ? "default" : "outline"} onClick={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </nav>

      {tab === "roadtrip" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Fuel className="h-5 w-5 text-primary" />
                Road Trip Fuel, EV, Toll &amp; Budget Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 text-xs">
              <label className="space-y-1"><span>Trip Distance (km)</span><Input type="number" min="1" value={distanceKm} onChange={(e) => setDistanceKm(Number(e.target.value) || 0)} /></label>
              <label className="space-y-1"><span>Petrol Mileage (km/L)</span><Input type="number" min="1" value={mileageKmpl} onChange={(e) => setMileageKmpl(Number(e.target.value) || 1)} /></label>
              <label className="space-y-1"><span>Petrol Price (₹/L)</span><Input type="number" step="0.5" value={petrolRate} onChange={(e) => setPetrolRate(Number(e.target.value) || 0)} /></label>
              <label className="space-y-1"><span>Diesel Price (₹/L) / Mileage</span><div className="flex gap-1"><Input type="number" step="0.5" value={dieselRate} onChange={(e) => setDieselRate(Number(e.target.value) || 0)} /><Input type="number" value={dieselMileage} onChange={(e) => setDieselMileage(Number(e.target.value) || 1)} /></div></label>
              <label className="space-y-1"><span>EV Energy (kWh/100km) / ₹/kWh</span><div className="flex gap-1"><Input type="number" value={evKwhPer100} onChange={(e) => setEvKwhPer100(Number(e.target.value) || 0)} /><Input type="number" value={evTariff} onChange={(e) => setEvTariff(Number(e.target.value) || 0)} /></div></label>
              <label className="space-y-1"><span>Indicative Toll Rate (₹/km)</span><Input type="number" step="0.1" value={tollPerKmEst} onChange={(e) => setTollPerKmEst(Number(e.target.value) || 0)} /></label>
              <label className="space-y-1"><span>Stay &amp; Food Budget (₹)</span><Input type="number" step="500" value={hotelFoodBudget} onChange={(e) => setHotelFoodBudget(Number(e.target.value) || 0)} /></label>
              <label className="space-y-1"><span>Number of Travelers (Split)</span><Input type="number" min="1" value={travelers} onChange={(e) => setTravelers(Number(e.target.value) || 1)} /></label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="h-5 w-5 text-primary" />
                Fuel Comparison &amp; Split Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Petrol Cost</p><p className="font-bold">₹{Math.round(petrolFuelCost).toLocaleString("en-IN")}</p></div>
                <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Diesel Cost</p><p className="font-bold">₹{Math.round(dieselFuelCost).toLocaleString("en-IN")}</p></div>
                <div className="rounded-lg border bg-emerald-500/5 p-3"><p className="text-xs text-muted-foreground">EV Charge</p><p className="font-bold text-emerald-600">₹{Math.round(evChargeCost).toLocaleString("en-IN")}</p></div>
              </div>
              <div className="rounded-xl border bg-primary/5 p-4 space-y-1">
                <div className="flex justify-between"><span>Estimated Highway Toll (Indicative)</span><strong>₹{Math.round(estTollCost).toLocaleString("en-IN")}</strong></div>
                <div className="flex justify-between"><span>Total Petrol Trip Budget</span><strong>₹{Math.round(totalTripBudget).toLocaleString("en-IN")}</strong></div>
                <div className="flex justify-between text-base font-extrabold text-primary border-t pt-2">
                  <span>Per Person Share ({travelers} travelers)</span>
                  <span>₹{Math.round(perPersonCost).toLocaleString("en-IN")}</span>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Toll costs above are distance estimates only. Check official plaza-wise NHAI FASTag tariffs at{" "}
                <a href="https://tis.nhai.gov.in/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">tis.nhai.gov.in</a>.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "railway" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Train className="h-5 w-5 text-primary" />
                Indian Railway Station Code Finder &amp; Official Live Portals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input value={stationQ} onChange={(e) => setStationQ(e.target.value)} placeholder="Search station code, city or state (e.g. NDLS, Howrah, Pune)..." />
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                {matchingStations.map((st) => (
                  <div key={st.code} className="rounded-lg border p-3 flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{st.name}</p>
                      <p className="text-muted-foreground">{st.city}, {st.state} · {st.zone}</p>
                    </div>
                    <Badge>{st.code}</Badge>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border bg-muted/20 p-4 space-y-2 text-xs">
                <p className="font-semibold">Official Indian Railways Live Status, Seat Availability &amp; PNR Portals</p>
                <p className="text-muted-foreground">
                  ContentVerse never fabricates live railway seat availability or PNR status. Use the official portals or our existing helpers:
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/tools/pnr-status" className="rounded-full border bg-background px-3 py-1 text-primary hover:border-primary">PNR Status Tool<InlineForwardArrow /></Link>
                  <Link href="/tools/train-running-status" className="rounded-full border bg-background px-3 py-1 text-primary hover:border-primary">Train Running Status<InlineForwardArrow /></Link>
                  <a href="https://enquiry.indianrail.gov.in/mntes/" target="_blank" rel="noopener noreferrer" className="rounded-full border bg-background px-3 py-1 text-primary hover:border-primary">Official NTES Live <ArrowRight className="inline h-3 w-3" /></a>
                  <a href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noopener noreferrer" className="rounded-full border bg-background px-3 py-1 text-primary hover:border-primary">IRCTC Seat Availability <ArrowRight className="inline h-3 w-3" /></a>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Standard Indian Railway Coach Layouts</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {COACH_LAYOUTS.map((c) => (
                <div key={c.code} className="rounded-lg border p-3 space-y-1">
                  <div className="flex justify-between font-semibold"><span>{c.code}</span><Badge variant="outline">{c.berths} seats</Badge></div>
                  <p className="text-muted-foreground">{c.pattern}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "metro" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-primary" />
              Indian Metro Fare Estimator &amp; Official Portals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <label className="space-y-1 font-medium">
                <span>Metro Network</span>
                <GlassSelect value={metroId} onChange={(e) => setMetroId(e.target.value)} className="h-10 w-full px-3 text-sm">
                  {METRO_NETWORKS.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.city})</option>)}
                </GlassSelect>
              </label>
              <label className="space-y-1 font-medium">
                <span>Approximate Distance (km)</span>
                <Input type="number" min="1" max="80" value={metroKm} onChange={(e) => setMetroKm(Number(e.target.value) || 1)} />
              </label>
            </div>
            <div className="rounded-xl border bg-primary/5 p-4 space-y-1.5">
              <p className="text-xs text-muted-foreground">Estimated Standard Token Fare ({selectedMetro.name})</p>
              <p className="text-2xl font-extrabold text-primary">₹{estMetroFare}</p>
              <p className="text-xs text-muted-foreground">{selectedMetro.fareRule}</p>
              <a href={selectedMetro.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline pt-1">
                Official {selectedMetro.name} Route &amp; Fare Calculator <ArrowRight className="h-3 w-3" />
              </a>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "vehicle" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Car className="h-5 w-5 text-primary" />
              Vehicle Age, Running Cost &amp; Official Traffic Challan Portals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <label className="space-y-1 font-medium"><span>Registration Year</span><Input type="number" min="1990" max="2026" value={regYear} onChange={(e) => setRegYear(Number(e.target.value) || 2020)} /></label>
              <label className="space-y-1 font-medium"><span>Annual Distance (km)</span><Input type="number" min="500" step="500" value={annualKm} onChange={(e) => setAnnualKm(Number(e.target.value) || 1000)} /></label>
              <label className="space-y-1 font-medium"><span>Annual Service / Insurance (₹)</span><Input type="number" min="0" step="1000" value={annualMaint} onChange={(e) => setAnnualMaint(Number(e.target.value) || 0)} /></label>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 text-sm">
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Vehicle Age (in 2026)</p><p className="text-lg font-bold">{vehicleAge} Years</p></div>
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Annual Fuel + Service</p><p className="text-lg font-bold">₹{Math.round(annualFuelCost + annualMaint).toLocaleString("en-IN")}</p></div>
              <div className="rounded-lg border bg-primary/5 p-3"><p className="text-xs text-muted-foreground">Running Cost per km</p><p className="text-lg font-bold text-primary">₹{runningCostPerKm.toFixed(2)}/km</p></div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs pt-1">
              <Link href="/tools/rto-finder" className="rounded-full border px-3 py-1.5 hover:border-primary">State-wise RTO Code Finder<InlineForwardArrow /></Link>
              <Link href="/tools/vehicle-plate-decoder" className="rounded-full border px-3 py-1.5 hover:border-primary">Number Plate Decoder<InlineForwardArrow /></Link>
              <a href="https://echallan.parivahan.gov.in/index/accused-challan" target="_blank" rel="noopener noreferrer" className="rounded-full border px-3 py-1.5 text-primary hover:border-primary">
                Official Parivahan eChallan Check <ArrowRight className="inline h-3 w-3" />
              </a>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "planner" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><CheckSquare className="h-4 w-4 text-primary" /> Travel Packing Checklist</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {PACKING_DEFAULTS.map((item) => (
                <label key={item} className="flex items-center gap-2 rounded-lg border p-2.5 cursor-pointer">
                  <input type="checkbox" checked={Boolean(packChecked[item])} onChange={() => togglePack(item)} />
                  <span className={packChecked[item] ? "line-through text-muted-foreground" : ""}>{item}</span>
                </label>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Trip Itinerary Builder</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex gap-2">
                <Input value={newDay} onChange={(e) => setNewDay(e.target.value)} placeholder="Day 2" className="w-24" />
                <Input value={newPlan} onChange={(e) => setNewPlan(e.target.value)} placeholder="Places & activities..." />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    if (!newPlan.trim()) return;
                    setItinerary((p) => [...p, { day: newDay || `Day ${p.length + 1}`, plan: newPlan.trim() }]);
                    setNewPlan("");
                  }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <ul className="space-y-2">
                {itinerary.map((it, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2 rounded-lg border p-2.5">
                    <span><strong>{it.day}:</strong> {it.plan}</span>
                    <button type="button" onClick={() => setItinerary((p) => p.filter((_, i) => i !== idx))} aria-label="Remove day">
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
