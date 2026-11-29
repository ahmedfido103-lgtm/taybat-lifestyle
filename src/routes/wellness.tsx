import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Activity, Award, Check, Dumbbell, Flame, Footprints, HeartPulse, Lightbulb, Plus, Scale, Target, Timer, Trash2, Droplets } from "lucide-react";
import { PageHeader } from "@/components/tayebat/app-shell";
import type { ReactNode } from "react";

export const Route = createFileRoute("/wellness")({ component: WellnessPage });

type Log = { id: string; date: string; type: string; value: number; unit: string; note?: string };
const today = () => new Date().toLocaleDateString("en-CA");
const read = <T,>(key: string, fallback: T): T => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } };
const save = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };

const advice = [
  "اجعل الحركة جزءًا من يومك: فترات مشي قصيرة تتجمع لتصنع فرقًا.",
  "حاول تثبيت موعد النوم والاستيقاظ قدر الإمكان.",
  "خذ استراحة قصيرة من الجلوس وتحرك لبضع دقائق.",
  "تناول الطعام بوعي وبهدوء، وانتبه لإشارات الشبع.",
  "ابدأ التمرين تدريجيًا واختر مستوى يناسب قدرتك الحالية.",
  "خصص وقتًا للراحة والتعافي؛ الاستمرارية أهم من المبالغة.",
  "اجعل زجاجة الماء قريبة منك وتابع احتياجك دون إجبار نفسك على كمية ثابتة.",
];
const workouts = [
  { id: "brisk-walk", name: "المشي النشط", group: "كارديو", level: "مبتدئ", duration: 20, sets: "جلسة واحدة", reps: "15–20 دقيقة", rest: "حسب الحاجة", target: "القلب والساقان", detail: "امشِ بخطوات مريحة وسريعة نسبيًا، مع إبقاء الرأس مرفوعًا والكتفين مسترخيين. اختر سرعة تسمح لك بالتحدث بجمل قصيرة.", cue: "ابدأ ببطء 3–5 دقائق ثم زد السرعة تدريجيًا.", icon: "🚶" },
  { id: "wall-pushup", name: "ضغط الحائط", group: "الصدر والذراعان", level: "مبتدئ", duration: 6, sets: "2 مجموعات", reps: "8–12 تكرارًا", rest: "60 ثانية", target: "الصدر والكتف الأمامي والعضلة ثلاثية الرؤوس", detail: "قف أمام الحائط وضع الكفين بمستوى الصدر وأوسع قليلًا من الكتفين. اثنِ المرفقين للاقتراب من الحائط ثم ادفع للعودة دون تقويس أسفل الظهر.", cue: "اجعل الجسم خطًا مستقيمًا ولا تدفع إلى مدى يسبب ألمًا.", icon: "🤸" },
  { id: "chair-squat", name: "القرفصاء إلى كرسي", group: "الساقان", level: "مبتدئ", duration: 8, sets: "2 مجموعات", reps: "8–10 تكرارات", rest: "60–90 ثانية", target: "الفخذان والأرداف", detail: "قف أمام كرسي ثابت والقدمان بعرض الكتفين. ادفع الوركين للخلف وانزل ببطء حتى تلامس الكرسي ثم قف مع ضغط القدمين على الأرض.", cue: "حافظ على الركبتين باتجاه أصابع القدمين واستخدم الكرسي للدعم عند الحاجة.", icon: "🪑" },
  { id: "glute-bridge", name: "جسر الحوض", group: "الأرداف والجذع", level: "مبتدئ", duration: 8, sets: "2 مجموعات", reps: "10–12 تكرارًا", rest: "60 ثانية", target: "الأرداف وعضلات الجذع", detail: "استلقِ على ظهرك مع ثني الركبتين والقدمين على الأرض. شد عضلات البطن وارفع الحوض حتى يصبح الجذع والفخذان في خط مريح، ثم انزل ببطء.", cue: "لا تبالغ في تقويس أسفل الظهر ولا تحبس النفس.", icon: "🌉" },
  { id: "bird-dog", name: "الطائر والكلب", group: "الظهر والجذع", level: "مبتدئ", duration: 7, sets: "2 مجموعات", reps: "6–8 لكل جانب", rest: "45–60 ثانية", target: "عضلات الظهر العميقة والجذع", detail: "ابدأ على اليدين والركبتين. مد الذراع اليمنى والساق اليسرى بهدوء مع تثبيت الحوض، ثم عد وبدّل الجهة.", cue: "قلّل مدى الحركة إذا مال الحوض أو شعرت بعدم اتزان.", icon: "🐦" },
  { id: "calf-raise", name: "رفع الكعبين", group: "الساقان", level: "مبتدئ", duration: 5, sets: "2 مجموعات", reps: "12–15 تكرارًا", rest: "45 ثانية", target: "عضلات بطة الساق", detail: "قف بجوار حائط أو كرسي للدعم. ارفع الكعبين ببطء حتى تقف على مقدمة القدمين، اثبت لحظة ثم انزل بتحكم.", cue: "استخدم دعمًا ثابتًا وحافظ على الحركة دون ارتداد.", icon: "🦶" },
  { id: "seated-row-band", name: "سحب مطاط المقاومة جلوسًا", group: "الظهر", level: "متوسط", duration: 8, sets: "2 مجموعات", reps: "10–12 تكرارًا", rest: "60 ثانية", target: "منتصف الظهر والعضلات بين لوحي الكتف", detail: "اجلس باستقامة وثبّت شريط مقاومة آمنًا أمامك. اسحب المرفقين للخلف قرب الجذع ثم عد ببطء مع التحكم في الشريط.", cue: "لا ترفع الكتفين نحو الأذنين، وتأكد من ثبات الشريط قبل البدء.", icon: "🧵" },
  { id: "incline-pushup", name: "ضغط على سطح مرتفع", group: "الصدر والذراعان", level: "متوسط", duration: 7, sets: "2 مجموعات", reps: "8–10 تكرارات", rest: "60–90 ثانية", target: "الصدر والكتف والذراعان", detail: "ضع اليدين على سطح ثابت مرتفع مثل طاولة متينة. حافظ على الجسم مستقيمًا، اثنِ المرفقين للاقتراب من السطح ثم ادفع للعودة.", cue: "ابدأ بسطح مرتفع وثابت، وتوقف إذا ظهر ألم في الكتف أو الرسغ.", icon: "💪" },
  { id: "dead-bug", name: "الحشرة الميتة", group: "الجذع", level: "متوسط", duration: 6, sets: "2 مجموعات", reps: "6–8 لكل جانب", rest: "45–60 ثانية", target: "عضلات البطن العميقة وتثبيت الجذع", detail: "استلقِ على ظهرك وارفع الذراعين والركبتين. مد ذراعًا وساقًا معاكسة ببطء مع إبقاء أسفل الظهر في وضع مريح، ثم بدّل.", cue: "قلّل مدى المد إذا ارتفع أسفل الظهر عن الأرض.", icon: "🧘" },
  { id: "stationary-bike", name: "الدراجة الثابتة", group: "كارديو", level: "متوسط", duration: 15, sets: "جلسة واحدة", reps: "10–15 دقيقة", rest: "حسب الحاجة", target: "اللياقة القلبية والتنفسية والساقان", detail: "اضبط المقعد بحيث تبقى الركبة مثنية قليلًا عند أسفل دورة الدواسة. ابدأ بمقاومة منخفضة وحافظ على وتيرة منتظمة.", cue: "ابدأ بالإحماء وخفّض السرعة تدريجيًا في نهاية الجلسة.", icon: "🚴" },
  { id: "shoulder-mobility", name: "تحريك الكتفين بلطف", group: "المرونة", level: "كل المستويات", duration: 4, sets: "1–2 مجموعة", reps: "8 دوائر لكل اتجاه", rest: "دون راحة محددة", target: "حركة الكتفين وأعلى الظهر", detail: "قف أو اجلس باستقامة. حرّك الكتفين في دوائر صغيرة وبطيئة للأمام ثم للخلف ضمن مدى مريح.", cue: "هذا تمرين حركة لطيف وليس علاجًا لإصابة؛ لا تتجاوز مدى خاليًا من الألم.", icon: "🔄" },
  { id: "gentle-back-stretch", name: "إطالة لطيفة للظهر", group: "المرونة", level: "كل المستويات", duration: 5, sets: "1–2 مجموعة", reps: "15–20 ثانية", rest: "حسب الحاجة", target: "مرونة الظهر والوركين", detail: "اختر وضعية مريحة مثل وضعية الطفل المعدلة مع دعم الوسادة، وتنفس بهدوء دون ضغط أو شد قوي.", cue: "تجنب الإطالة عند وجود ألم حاد أو تنميل أو إصابة غير مقيمة.", icon: "🌿" },
];
const workoutPlans = [
  { day: "السبت", title: "حركة وكارديو", items: "مشي نشط 15–20 دقيقة + تحريك الكتفين", level: "مبتدئ" },
  { day: "الأحد", title: "تقوية الجسم", items: "قرفصاء إلى كرسي + ضغط الحائط + جسر الحوض", level: "مبتدئ" },
  { day: "الاثنين", title: "استشفاء نشط", items: "مشي هادئ 10–15 دقيقة + إطالة لطيفة", level: "مبتدئ" },
  { day: "الثلاثاء", title: "الظهر والجذع", items: "الطائر والكلب + الحشرة الميتة + مشي خفيف", level: "متوسط" },
  { day: "الأربعاء", title: "كارديو", items: "دراجة ثابتة أو مشي 15–20 دقيقة", level: "متوسط" },
  { day: "الخميس", title: "تقوية متوازنة", items: "ضغط على سطح مرتفع + سحب مطاط المقاومة + رفع الكعبين", level: "متوسط" },
  { day: "الجمعة", title: "راحة", items: "راحة أو حركة خفيفة اختيارية", level: "كل المستويات" },
];
const challenges = ["امشِ 15 دقيقة اليوم", "تحرك 5 دقائق بعد كل ساعة جلوس", "أكمل جلسة إطالة لطيفة", "سجّل قياسًا صحيًا واحدًا", "حضّر وجبة منزلية بوعي", "اذهب للنوم في موعدك المعتاد", "جرّب تمرينًا مناسبًا لمستواك"];

function WellnessPage() {
  const [logs, setLogs] = useState<Log[]>(() => read("tayebat-wellness-logs", []));
  const [water, setWater] = useState<number>(() => read("tayebat-water-" + today(), 0));
  const [habits, setHabits] = useState<string[]>(() => read("tayebat-habits-" + today(), []));
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [carbs, setCarbs] = useState("");
  const [minutes, setMinutes] = useState("30");
  const [activity, setActivity] = useState("مشي متوسط");
  const [bodyWeight, setBodyWeight] = useState("75");
  const [metric, setMetric] = useState("ضغط الدم");
  const [metricValue, setMetricValue] = useState("");
  const [metricNote, setMetricNote] = useState("");
  const [doneWorkout, setDoneWorkout] = useState<string[]>(() => read("tayebat-workouts-done-" + today(), []));
  const [workoutGroup, setWorkoutGroup] = useState("الكل");
  const [workoutLevel, setWorkoutLevel] = useState("الكل");
  const [expandedWorkout, setExpandedWorkout] = useState<string | null>(null);
  const [tab, setTab] = useState<"today" | "fitness" | "tools" | "health">("today");

  const persistLogs = (next: Log[]) => { setLogs(next); save("tayebat-wellness-logs", next); };
  const bmi = useMemo(() => { const w = Number(weight), h = Number(height) / 100; return w > 0 && h > 0 ? w / (h * h) : null; }, [weight, height]);
  const burned = useMemo(() => {
    const met = activity === "مشي هادئ" ? 2.8 : activity === "مشي متوسط" ? 3.5 : activity === "جري خفيف" ? 7 : activity === "دراجة" ? 6 : 4;
    const kcal = met * 3.5 * Number(bodyWeight || 0) / 200 * Number(minutes || 0);
    return Number.isFinite(kcal) ? Math.round(kcal) : 0;
  }, [activity, bodyWeight, minutes]);
  const dailyAdvice = advice[(new Date().getDay() + new Date().getDate()) % advice.length];
  const challenge = challenges[(new Date().getDate() - 1) % challenges.length];
  const todayLogs = logs.filter((l) => l.date === today());
  const addLog = (type: string, value: number, unit: string, note?: string) => {
    if (!Number.isFinite(value) || value <= 0) return;
    persistLogs([{ id: crypto.randomUUID(), date: today(), type, value, unit, note }, ...logs].slice(0, 500));
  };

  return <div className="pb-8">
    <PageHeader eyebrow="مساحة جديدة في دليل الطيبات" title="حياتي الصحية" subtitle="تابع نشاطك وعاداتك ومؤشراتك اليومية في مكان واحد." />
    <div className="mx-4 rounded-3xl bg-hero p-5 text-primary-foreground shadow-soft">
      <div className="flex items-center gap-2 text-sm opacity-90"><Activity size={17}/> ملخص اليوم</div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-white/15 p-3"><Droplets size={18}/><b className="mt-1 block text-2xl">{water}</b><span className="text-xs">أكواب مياه</span></div>
        <div className="rounded-2xl bg-white/15 p-3"><Check size={18}/><b className="mt-1 block text-2xl">{habits.length}/3</b><span className="text-xs">عادات مكتملة</span></div>
        <div className="rounded-2xl bg-white/15 p-3"><HeartPulse size={18}/><b className="mt-1 block text-2xl">{todayLogs.length}</b><span className="text-xs">تسجيل اليوم</span></div>
      </div>
    </div>
    <nav className="mx-4 my-4 grid grid-cols-4 gap-1 rounded-2xl bg-muted p-1">
      {([{id:"today",label:"يومي"},{id:"fitness",label:"التمارين"},{id:"tools",label:"الحاسبات"},{id:"health",label:"المؤشرات"}] as const).map(x=><button key={x.id} onClick={()=>setTab(x.id)} className={`rounded-xl px-1 py-2 text-xs font-semibold ${tab===x.id?"bg-card text-primary shadow-sm":"text-muted-foreground"}`}>{x.label}</button>)}
    </nav>

    {tab === "today" && <div className="mx-4 space-y-3">
      <Panel icon={<Lightbulb/>} title="نصيحة اليوم"><p className="text-sm leading-7">{dailyAdvice}</p></Panel>
      <Panel icon={<Award/>} title="تحدي اليوم"><p className="text-sm">{challenge}</p><p className="mt-1 text-xs text-muted-foreground">تحدٍ توعوي عام؛ اختر ما يناسب قدرتك وظروفك.</p></Panel>
      <Panel icon={<Droplets/>} title="متابعة شرب المياه" desc="سجّل ما شربته خلال اليوم. الهدف قابل للتعديل حسب احتياجك وتعليمات طبيبك.">
        <div className="flex items-center justify-between"><span className="text-3xl font-bold text-primary">{water} <small className="text-sm font-normal">كوب</small></span><div className="flex gap-2"><button onClick={()=>{const n=Math.max(0,water-1);setWater(n);save("tayebat-water-"+today(),n)}} className="rounded-xl border px-4 py-2">−</button><button onClick={()=>{const n=water+1;setWater(n);save("tayebat-water-"+today(),n)}} className="rounded-xl bg-primary px-4 py-2 text-primary-foreground">+ كوب</button></div></div>
      </Panel>
      <Panel icon={<Target/>} title="عاداتي اليوم">
        {["مشي أو حركة","وجبات بوعي","موعد نوم منتظم"].map(item=><label key={item} className="flex items-center gap-3 border-b py-3 text-sm last:border-0"><input type="checkbox" checked={habits.includes(item)} onChange={e=>{const n=e.target.checked?[...habits,item]:habits.filter(x=>x!==item);setHabits(n);save("tayebat-habits-"+today(),n)}} className="size-5 accent-emerald-700"/>{item}</label>)}
      </Panel>
    </div>}

    {tab === "fitness" && <div className="mx-4 space-y-3">
      <section className="overflow-hidden rounded-2xl bg-hero p-4 text-primary-foreground shadow-soft">
        <div className="flex items-center justify-between gap-3"><div><p className="text-xs opacity-80">مكتبة الحركة واللياقة</p><h2 className="mt-1 text-xl font-bold">اختر تمرينك اليوم</h2><p className="mt-1 text-xs leading-5 opacity-85">تعليمات واضحة، عضلات مستهدفة، ومجموعات مقترحة.</p></div><Dumbbell className="size-10 shrink-0"/></div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-white/15 p-2"><b className="block text-xl">{workouts.length}</b><span className="text-[10px] opacity-85">تمرينًا</span></div><div className="rounded-xl bg-white/15 p-2"><b className="block text-xl">{doneWorkout.length}</b><span className="text-[10px] opacity-85">منجز اليوم</span></div><div className="rounded-xl bg-white/15 p-2"><b className="block text-xl">7</b><span className="text-[10px] opacity-85">أيام بالخطة</span></div></div>
      </section>
      <Panel icon={<Award/>} title="برنامج أسبوعي مقترح" desc="خطة عامة قابلة للتعديل وليست وصفة تدريب شخصية. ابدأ بمستوى يناسب قدرتك واترك وقتًا للتعافي.">
        <div className="space-y-2">{workoutPlans.map((plan)=><div key={plan.day} className="flex gap-3 rounded-xl border p-3"><div className="grid size-12 shrink-0 place-items-center rounded-xl bg-secondary text-xs font-bold text-primary">{plan.day}</div><div className="min-w-0"><b className="text-sm">{plan.title}</b><p className="mt-1 text-xs leading-5 text-muted-foreground">{plan.items}</p><span className="mt-1 inline-block rounded-full bg-muted px-2 py-0.5 text-[10px]">{plan.level}</span></div></div>)}</div>
      </Panel>
      <Panel icon={<Dumbbell/>} title="مكتبة التمارين" desc="اختر مجموعة العضلات أو المستوى لعرض التمارين المناسبة.">
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{["الكل","كارديو","الصدر والذراعان","الظهر","الظهر والجذع","الساقان","الأرداف والجذع","الجذع","المرونة"].map(group=><button key={group} onClick={()=>setWorkoutGroup(group)} className={`shrink-0 rounded-full border px-3 py-2 text-xs ${workoutGroup===group?"border-primary bg-primary text-primary-foreground":"bg-background text-muted-foreground"}`}>{group}</button>)}</div>
        <div className="mb-3 flex gap-2">{["الكل","مبتدئ","متوسط","كل المستويات"].map(level=><button key={level} onClick={()=>setWorkoutLevel(level)} className={`rounded-lg px-3 py-1.5 text-xs ${workoutLevel===level?"bg-secondary font-bold text-primary":"bg-muted text-muted-foreground"}`}>{level}</button>)}</div>
        <div className="space-y-2">{workouts.filter(w=>(workoutGroup==="الكل"||w.group===workoutGroup)&&(workoutLevel==="الكل"||w.level===workoutLevel)).map(w=><article key={w.id} className="overflow-hidden rounded-xl border">
          <button onClick={()=>setExpandedWorkout(expandedWorkout===w.id?null:w.id)} className="flex w-full items-center gap-3 p-3 text-right">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-secondary text-2xl">{w.icon}</span><span className="min-w-0 flex-1"><b className="block text-sm">{w.name}</b><small className="mt-1 block text-xs text-muted-foreground">{w.group} · {w.level} · {w.duration} دقائق</small></span><span className="text-xs font-semibold text-primary">{expandedWorkout===w.id?"إغلاق":"التفاصيل"}</span>
          </button>
          {expandedWorkout===w.id&&<div className="border-t bg-muted/30 p-3"><div className="grid grid-cols-2 gap-2"><div className="rounded-lg bg-card p-2"><small className="text-muted-foreground">المجموعات</small><b className="mt-1 block text-sm">{w.sets}</b></div><div className="rounded-lg bg-card p-2"><small className="text-muted-foreground">التكرارات / المدة</small><b className="mt-1 block text-sm">{w.reps}</b></div><div className="rounded-lg bg-card p-2"><small className="text-muted-foreground">الراحة</small><b className="mt-1 block text-sm">{w.rest}</b></div><div className="rounded-lg bg-card p-2"><small className="text-muted-foreground">العضلات المستهدفة</small><b className="mt-1 block text-xs leading-5">{w.target}</b></div></div><p className="mt-3 text-sm font-semibold">طريقة الأداء</p><p className="mt-1 text-sm leading-7 text-muted-foreground">{w.detail}</p><p className="mt-2 rounded-lg border border-gold/40 bg-gold-soft p-2 text-xs leading-6 text-gold-foreground"><b>نصيحة:</b> {w.cue}</p><button onClick={()=>{const next=doneWorkout.includes(w.id)?doneWorkout:[...doneWorkout,w.id];setDoneWorkout(next);save("tayebat-workouts-done-"+today(),next)}} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground"><Check size={16}/> {doneWorkout.includes(w.id)?"تم تسجيله اليوم":"سجل إتمام التمرين"}</button></div>}
        </article>)}{workouts.filter(w=>(workoutGroup==="الكل"||w.group===workoutGroup)&&(workoutLevel==="الكل"||w.level===workoutLevel)).length===0&&<p className="p-4 text-center text-sm text-muted-foreground">لا توجد تمارين مطابقة لهذا الاختيار.</p>}</div>
        {doneWorkout.length>0&&<p className="mt-3 text-xs text-primary">أحسنت! أنجزت {doneWorkout.length} من تمارين اليوم.</p>}
      </Panel>
      <Panel icon={<Footprints/>} title="حاسبة النشاط والسعرات التقديرية">
        <label className="mb-2 block text-xs">نوع النشاط</label><select value={activity} onChange={e=>setActivity(e.target.value)} className="mb-3 w-full rounded-xl border bg-background p-3 text-sm"><option>مشي هادئ</option><option>مشي متوسط</option><option>جري خفيف</option><option>دراجة</option><option>تمارين عامة</option></select>
        <div className="grid grid-cols-2 gap-2"><Field label="وزنك بالكجم" value={bodyWeight} onChange={setBodyWeight}/><Field label="المدة بالدقائق" value={minutes} onChange={setMinutes}/></div>
        <div className="mt-3 rounded-xl bg-secondary p-4"><span className="text-xs text-muted-foreground">السعرات التقديرية المستهلكة</span><b className="mt-1 block text-3xl text-primary">{burned} <small className="text-sm">كيلو كالوري</small></b></div>
        <p className="mt-2 text-[11px] leading-5 text-muted-foreground">تقدير تقريبي يعتمد على الوزن والمدة وشدة النشاط (MET)، وليس قياسًا مباشرًا. لا يحدد كمية الكربوهيدرات التي تم حرقها.</p>
      </Panel>
    </div>}

    {tab === "tools" && <div className="mx-4 space-y-3">
      <Panel icon={<Scale/>} title="حاسبة مؤشر كتلة الجسم BMI" desc="مؤشر استرشادي للبالغين، ولا يكفي وحده لتقييم الصحة أو تركيب الجسم.">
        <div className="grid grid-cols-2 gap-2"><Field label="الوزن بالكيلوجرام" value={weight} onChange={setWeight}/><Field label="الطول بالسنتيمتر" value={height} onChange={setHeight}/></div>
        {bmi!==null&&<div className="mt-3 rounded-xl bg-secondary p-3"><b className="text-2xl text-primary">{bmi.toFixed(1)}</b><p className="text-xs text-muted-foreground">قيمة BMI محسوبة تقريبيًا. التفسير يختلف للأطفال والحوامل وبعض الحالات الرياضية.</p></div>}
      </Panel>
      <Panel icon={<Flame/>} title="متابعة الكربوهيدرات">
        <p className="mb-2 text-xs text-muted-foreground">أدخل كمية الكربوهيدرات التي تناولتها من ملصق غذائي أو مصدر موثوق. هذه الأداة لا تحسب الكربوهيدرات المحروقة.</p><Field label="جرام كربوهيدرات" value={carbs} onChange={setCarbs}/>
        <button onClick={()=>{addLog("كربوهيدرات",Number(carbs),"جم");setCarbs("")}} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary p-3 text-sm font-bold text-primary-foreground"><Plus size={16}/> تسجيل الكمية</button>
      </Panel>
    </div>}

    {tab === "health" && <div className="mx-4 space-y-3">
      <Panel icon={<HeartPulse/>} title="سجل المؤشرات الصحية" desc="أدخل القياسات التي حصلت عليها بنفسك. لا تستخدم هذه الصفحة لتشخيص حالة أو تعديل علاج.">
        <label className="mb-2 block text-xs">نوع القياس</label><select value={metric} onChange={e=>setMetric(e.target.value)} className="mb-2 w-full rounded-xl border bg-background p-3 text-sm"><option>ضغط الدم</option><option>سكر الدم</option><option>معدل ضربات القلب</option><option>الوزن</option><option>محيط الخصر</option><option>ساعات النوم</option></select>
        <Field label="القيمة (اكتب الوحدة في الملاحظات)" value={metricValue} onChange={setMetricValue}/><input value={metricNote} onChange={e=>setMetricNote(e.target.value)} placeholder="ملاحظات / الوحدة مثل mmHg أو mg/dL" className="mt-2 w-full rounded-xl border bg-background p-3 text-sm"/>
        <button onClick={()=>{addLog(metric,Number(metricValue),metric==="ساعات النوم"?"ساعة":metric==="الوزن"?"كجم":"قيمة",metricNote);setMetricValue("");setMetricNote("")}} className="mt-2 w-full rounded-xl bg-primary p-3 text-sm font-bold text-primary-foreground">حفظ القياس</button>
      </Panel>
      <Panel icon={<Timer/>} title="آخر تسجيلاتك">
        {logs.slice(0,15).map(l=><div key={l.id} className="flex items-center justify-between border-b py-2 text-sm last:border-0"><span>{l.type}<small className="block text-xs text-muted-foreground">{l.date} {l.note?`· ${l.note}`:""}</small></span><b>{l.value} {l.unit}</b></div>)}
        {!logs.length&&<p className="text-sm text-muted-foreground">لا توجد قياسات مسجلة بعد.</p>}
        {logs.length>0&&<button onClick={()=>{persistLogs([])}} className="mt-3 flex items-center gap-2 text-xs text-destructive"><Trash2 size={14}/> حذف كل السجل من هذا الجهاز</button>}
      </Panel>
    </div>}
    <p className="mx-4 mt-5 rounded-xl border bg-muted/50 p-3 text-[11px] leading-6 text-muted-foreground">تنبيه: هذه أدوات عامة للتوعية والمتابعة وليست أجهزة قياس أو بديلًا عن الطبيب. تقديرات السعرات وBMI لها حدود وقد لا تناسب كل الأشخاص. تُحفظ بياناتك محليًا على هذا الجهاز في هذه النسخة، ولا تُرسل تلقائيًا إلى طبيب أو جهة صحية.</p>
  </div>;
}

function Panel({icon,title,desc,children}:{icon:ReactNode;title:string;desc?:string;children:ReactNode}) { return <section className="rounded-2xl border bg-card p-4 shadow-sm"><h2 className="flex items-center gap-2 font-display font-bold">{icon}<span>{title}</span></h2>{desc&&<p className="mb-3 mt-1 text-xs leading-6 text-muted-foreground">{desc}</p>}<div className="mt-3">{children}</div></section>; }
function Field({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void}) { return <label className="block text-xs text-muted-foreground">{label}<input type="number" min="0" step="any" value={value} onChange={e=>onChange(e.target.value)} className="mt-1 w-full rounded-xl border bg-background p-3 text-sm text-foreground"/></label>; }
