import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Leaf, Search, SearchX, Sparkles, X, Activity, Droplets, HeartPulse, Dumbbell, Utensils, ArrowUpLeft, Trophy, Lightbulb, BookOpen } from "lucide-react";
import { FOODS, searchFoods, type Food, type StatusFilter } from "@/data/foods";
import { FoodCard } from "@/components/tayebat/food-card";
import { FoodDrawer } from "@/components/tayebat/food-drawer";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "دليل الطيبات | يومك الصحي" },
      {
        name: "description",
        content: "رفيقك اليومي للتغذية واللياقة والعادات الصحية، مع دليل تفاعلي للأطعمة في نظام الطيبات.",
      },
      { property: "og:title", content: "دليل الطيبات التفاعلي" },
      { property: "og:description", content: "ابحث عن أي صنف واعرف هل هو مسموح أم ممنوع ومعدل تكراره." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FILTERS: { value: StatusFilter; label: string; active: string }[] = [
  { value: "all", label: "الكل", active: "bg-foreground text-background border-foreground" },
  { value: "staple", label: "أساسي يومي", active: "bg-gold text-gold-foreground border-gold" },
  { value: "limited", label: "مسموح بتكرار محدد", active: "bg-allowed text-allowed-foreground border-allowed" },
  { value: "forbidden", label: "ممنوع تماماً", active: "bg-forbidden text-forbidden-foreground border-forbidden" },
];

function Index() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [selected, setSelected] = useState<Food | null>(null);
  const [water, setWater] = useState(0);
  const [habitsDone, setHabitsDone] = useState(0);
  useEffect(() => {
    const day = new Date().toLocaleDateString("en-CA");
    try {
      setWater(Number(localStorage.getItem(`tayebat-water-${day}`) || 0));
      const habits = JSON.parse(localStorage.getItem(`tayebat-habits-${day}`) || "[]") as string[];
      setHabitsDone(habits.length);
    } catch { /* keep safe defaults when local storage is unavailable */ }
  }, []);

  const results = useMemo(() => searchFoods(query, filter), [query, filter]);
  const counts = useMemo(
    () => ({
      all: FOODS.length,
      staple: FOODS.filter((f) => f.status === "staple").length,
      limited: FOODS.filter((f) => f.status === "limited").length,
      forbidden: FOODS.filter((f) => f.status === "forbidden").length,
    }),
    [],
  );

  return (
    <>
      <section className="relative mx-3 mt-3 overflow-hidden rounded-[2rem] bg-hero px-5 pb-6 pt-6 text-primary-foreground shadow-soft sm:mx-4">
        <div className="pattern-dots pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium opacity-85"><Leaf className="size-3.5" /> غذاؤك · نشاطك · صحتك</p>
              <h1 className="mt-2 font-display text-2xl font-bold">يومك الصحي يبدأ هنا</h1>
              <p className="mt-1 text-xs leading-6 opacity-85">خطوات صغيرة تصنع عادات أفضل، يومًا بعد يوم.</p>
            </div>
            <div className="grid size-[4.5rem] shrink-0 place-items-center rounded-[1.5rem] border border-white/20 bg-white/10"><HeartPulse className="size-9" /></div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3"><Droplets className="size-4 opacity-90"/><b className="mt-1 block text-2xl">{water}</b><span className="text-[11px] opacity-80">أكواب مياه اليوم</span></div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3"><Activity className="size-4 opacity-90"/><b className="mt-1 block text-2xl">{habitsDone}/3</b><span className="text-[11px] opacity-80">عادات مكتملة</span></div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3"><Trophy className="size-4 opacity-90"/><b className="mt-1 block text-2xl">{Math.round((Math.min(water,8)/8*50)+(Math.min(habitsDone,3)/3*50))}%</b><span className="text-[11px] opacity-80">إنجاز اليوم</span></div>
          </div>
        </div>
      </section>

      <section className="px-4 pt-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-bold">مساحاتك اليومية</h2><span className="text-xs text-muted-foreground">كل ما تحتاجه في مكان واحد</span></div>
        <div className="grid grid-cols-2 gap-3">
          <Link to="/wellness" className="group rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-[.98]"><span className="grid size-11 place-items-center rounded-2xl bg-secondary text-primary"><Dumbbell className="size-5"/></span><b className="mt-3 block text-sm">اللياقة والنشاط</b><span className="mt-1 block text-xs leading-5 text-muted-foreground">تمارين، حاسبات ومتابعة صحية</span><span className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">ابدأ الآن <ArrowUpLeft className="size-3"/></span></Link>
          <Link to="/meals" className="group rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-[.98]"><span className="grid size-11 place-items-center rounded-2xl bg-gold-soft text-gold-deep"><Utensils className="size-5"/></span><b className="mt-3 block text-sm">وجباتي ووصفاتي</b><span className="mt-1 block text-xs leading-5 text-muted-foreground">أفكار وجبات وفحص المكونات</span><span className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">اكتشف الوجبات <ArrowUpLeft className="size-3"/></span></Link>
          <Link to="/rules" className="group rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-[.98]"><span className="grid size-11 place-items-center rounded-2xl bg-secondary text-primary"><BookOpen className="size-5"/></span><b className="mt-3 block text-sm">دليل الطيبات</b><span className="mt-1 block text-xs leading-5 text-muted-foreground">ابحث عن الأطعمة وتصنيفاتها</span><span className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">افتح الدليل <ArrowUpLeft className="size-3"/></span></Link>
          <Link to="/life" className="group rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-[.98]"><span className="grid size-11 place-items-center rounded-2xl bg-gold-soft text-gold-deep"><Sparkles className="size-5"/></span><b className="mt-3 block text-sm">رفيقك اليومي</b><span className="mt-1 block text-xs leading-5 text-muted-foreground">المساعد، المجتمع، والمزيد</span><span className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">استكشف <ArrowUpLeft className="size-3"/></span></Link>
        </div>
        <div className="mt-3 flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-3 text-gold-foreground"><Lightbulb className="mt-0.5 size-5 shrink-0"/><div><b className="text-sm">تذكير لطيف</b><p className="mt-1 text-xs leading-5">لا تبحث عن الكمال؛ اختر عادة صغيرة تستطيع الاستمرار عليها اليوم.</p></div></div>
      </section>

      <section className="px-4 pt-6">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-bold">ابحث في دليل الأطعمة</h2><span className="text-xs text-muted-foreground">{FOODS.length} صنف</span></div>
        <label className="relative block">
          <span className="sr-only">ابحث عن صنف</span>
          <Search className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث: أرز، فراخ، جبنة، تمر..." className="h-14 w-full rounded-2xl border bg-card pl-12 pr-12 text-base shadow-soft outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary [&::-webkit-search-cancel-button]:hidden" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="مسح البحث" className="absolute left-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-muted text-muted-foreground"><X className="size-4" /></button>}
        </label>
      </section>

      <div className="sticky top-[var(--app-top-inset)] z-20 flex flex-wrap gap-2 bg-background/95 px-4 py-3 backdrop-blur">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            aria-pressed={filter === f.value}
            className={cn(
              "flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-2 text-sm font-medium transition-colors",
              filter === f.value ? f.active : "text-muted-foreground",
            )}
          >
            {f.label}
            <span className="text-xs opacity-70">{counts[f.value]}</span>
          </button>
        ))}
      </div>

      <section className="px-4 pt-4">
        <div className="mb-2 flex items-center justify-between"><p className="text-xs text-muted-foreground">{results.length} نتيجة</p><span className="text-[11px] text-muted-foreground">اختر التصنيف المناسب</span></div>
        {results.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
            <SearchX className="size-8" />
            <p>لا توجد نتائج مطابقة. جرّب اسماً آخر أو غيّر الفلتر.</p>
          </div>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {results.map((food, i) => (
              <li key={food.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 12) * 20}ms` }}>
                <FoodCard food={food} onSelect={setSelected} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <FoodDrawer food={selected} onClose={() => setSelected(null)} />
    </>
  );
}
