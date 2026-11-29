import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bookmark, Brain, CheckCircle2, HeartHandshake, Lightbulb, MessageCircleHeart, Sparkles, Target } from "lucide-react";
import { PageHeader } from "@/components/tayebat/app-shell";

export const Route = createFileRoute("/mind")({ component: MindPage });

type Topic = "الكل" | "تطوير الذات" | "العلاقات" | "إدارة الضغوط" | "التواصل";
type Entry = { id: string; topic: Exclude<Topic, "الكل">; title: string; text: string; reflection: string; action: string };

// Original editorial copy for the app. These are not quotations or verified posts by the Facebook page.
const entries: Entry[] = [
  { id: "listen", topic: "التواصل", title: "اسمع لتفهم، لا لترد", text: "في الحوار، امنح الطرف الآخر وقتًا ليكمل فكرته. اسأل سؤالًا يوضح ما يقصده قبل أن تقدم رأيك؛ فالإنصات الجيد يقلل سوء الفهم ويجعل الحديث أكثر احترامًا.", reflection: "هل استمعت اليوم لشخص دون مقاطعته؟", action: "في محادثتك القادمة، اترك الطرف الآخر يكمل كلامه ثم لخّص ما فهمته." },
  { id: "small-step", topic: "تطوير الذات", title: "التغيير يبدأ بخطوة صغيرة", text: "لا تجعل ضخامة الهدف سببًا لتأجيله. اختر خطوة بسيطة يمكن تكرارها، ثم ابنِ عليها تدريجيًا. الاستمرار الواقعي أنفع من حماس كبير لا يدوم.", reflection: "ما أصغر خطوة تقربك من هدف مهم؟", action: "خصص عشر دقائق اليوم لمهمة تؤجلها منذ فترة." },
  { id: "pause", topic: "إدارة الضغوط", title: "توقف قليلًا قبل رد الفعل", text: "عندما تشعر بالتوتر، خذ لحظة لتبطئ ردك. ابتعد قليلًا إن أمكن، وتنفس بهدوء، ثم اختر كلماتك بعد أن تهدأ حدة الانفعال.", reflection: "ما الموقف الذي يستحق منك استجابة أهدأ؟", action: "قبل الرد على رسالة مزعجة، انتظر دقائق وأعد قراءتها." },
  { id: "boundaries", topic: "العلاقات", title: "الحدود الواضحة تحمي الاحترام", text: "يمكنك أن تكون لطيفًا وواضحًا في الوقت نفسه. عبّر عن وقتك واحتياجاتك بهدوء، ولا تعد بما لا تستطيع الالتزام به.", reflection: "هل وافقت مؤخرًا على شيء يفوق وقتك أو طاقتك؟", action: "تدرّب على قول: أحتاج أن أراجع وقتي قبل أن أؤكد." },
  { id: "self-talk", topic: "تطوير الذات", title: "راقب الطريقة التي تحدث بها نفسك", text: "الخطأ لا يختصر شخصيتك ولا يلغي ما تعلمته. استبدل جلد الذات بسؤال عملي: ما الذي حدث، وما الخطوة التي أستطيع تحسينها في المرة القادمة؟", reflection: "كيف تتحدث مع نفسك عندما تخطئ؟", action: "اكتب درسًا واحدًا تعلمته من موقف لم يسر كما أردت." },
  { id: "appreciation", topic: "العلاقات", title: "عبّر عن التقدير بوضوح", text: "لا تفترض أن الأشخاص يعرفون أنك تقدرهم. كلمة شكر محددة أو رسالة صادقة قد تجعل أثر التقدير أوضح وأعمق.", reflection: "من الشخص الذي يستحق منك كلمة شكر اليوم؟", action: "أرسل رسالة قصيرة تذكر فيها شيئًا محددًا تقدره في شخص ما." },
  { id: "focus", topic: "إدارة الضغوط", title: "أنجز الأهم قبل الأكثر إلحاحًا", text: "كثرة المهام قد تشتت الانتباه. حدد مهمة واحدة لها أثر مهم، وابدأ بها في فترة قصيرة بعيدًا عن الإشعارات والمقاطعات.", reflection: "ما المهمة الأهم التي تستحق أول وقتك؟", action: "اختر أولوية واحدة واعمل عليها 20 دقيقة دون مقاطعة." },
  { id: "disagree", topic: "التواصل", title: "الاختلاف لا يحتاج إلى خصومة", text: "يمكنك رفض الفكرة دون التقليل من صاحبها. تحدث عن الفكرة نفسها، واستخدم عبارات واضحة ومحترمة بدل الأحكام الشخصية.", reflection: "هل تستطيع عرض رأيك المختلف دون تجريح؟", action: "استخدم اليوم عبارة: أفهم وجهة نظرك، وأرى الأمر من زاوية مختلفة." },
  { id: "compare", topic: "تطوير الذات", title: "قارن تقدمك بنفسك", text: "ظروف الناس وبداياتهم وأولوياتهم مختلفة. متابعة تقدمك مقارنة بما كنت عليه تساعدك على رؤية التحسن دون أن تجعل حياة الآخرين مقياسًا وحيدًا لك.", reflection: "ما شيء أصبحت أفضل فيه مقارنة بالشهر الماضي؟", action: "سجل إنجازًا صغيرًا حققته مؤخرًا." },
  { id: "repair", topic: "العلاقات", title: "اعتذر بوضوح عندما تخطئ", text: "الاعتذار المسؤول يذكر التصرف الذي حدث ويعترف بأثره، دون تحويل الحديث إلى أعذار أو لوم للطرف الآخر. ثم يتبعه سلوك أفضل.", reflection: "هل هناك موقف يحتاج منك توضيحًا أو اعتذارًا؟", action: "إذا أخطأت، قدم اعتذارًا مباشرًا وحدد ما ستفعله لتجنب تكرار الأمر." },
  { id: "rest", topic: "إدارة الضغوط", title: "اجعل للراحة مكانًا في يومك", text: "الراحة ليست مكافأة لا تأتي إلا بعد إنهاء كل شيء. فترات التوقف القصيرة تساعدك على إعادة ترتيب انتباهك، خاصة في الأيام المزدحمة.", reflection: "متى كانت آخر استراحة حقيقية أخذتها؟", action: "خذ استراحة قصيرة بعيدًا عن الشاشة بين مهمتين." },
  { id: "curiosity", topic: "التواصل", title: "اسأل بدل أن تفترض", text: "قد تفسر الصمت أو اختلاف الأسلوب بطريقة غير صحيحة. السؤال الهادئ يفتح مجالًا للفهم ويقلل بناء المواقف على التخمين.", reflection: "ما أمر افترضته مؤخرًا دون أن تتأكد منه؟", action: "عندما تحتار في قصد شخص، اسأله بلطف بدل الاستنتاج." },
];

const todayKey = () => new Date().toLocaleDateString("en-CA");
const readList = (key: string): string[] => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as string[] : []; } catch { return []; } };
const saveList = (key: string, value: string[]) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* local storage may be unavailable */ } };

function MindPage() {
  const today = todayKey();
  const daily = entries[(Math.floor(new Date(`${today}T00:00:00`).getTime() / 86_400_000) % entries.length)];
  const [topic, setTopic] = useState<Topic>("الكل");
  const [favorites, setFavorites] = useState<string[]>(() => readList("tayebat-mind-favorites"));
  const [completed, setCompleted] = useState(() => { try { return localStorage.getItem("tayebat-mind-challenge-date") === today; } catch { return false; } });
  const [showSaved, setShowSaved] = useState(false);
  const visible = useMemo(() => entries.filter((entry) => (topic === "الكل" || entry.topic === topic) && (!showSaved || favorites.includes(entry.id))), [topic, showSaved, favorites]);
  const toggleFavorite = (id: string) => { const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id]; setFavorites(next); saveList("tayebat-mind-favorites", next); };
  const completeChallenge = () => { setCompleted(true); try { localStorage.setItem("tayebat-mind-challenge-date", today); } catch { /* storage may be unavailable */ } };

  return <div className="pb-8">
    <PageHeader eyebrow="وعي · علاقات · نمو شخصي" title="وعي وحياة" subtitle="أفكار قصيرة تساعدك على التأمل وتحويل المعنى إلى خطوة عملية في يومك." />
    <div className="mx-4 space-y-4">
      <section className="overflow-hidden rounded-[28px] bg-hero p-5 text-primary-foreground shadow-soft">
        <div className="flex items-center gap-2 text-xs opacity-90"><Sparkles size={15}/> فكرة اليوم</div>
        <h2 className="mt-3 text-xl font-bold leading-relaxed">{daily.title}</h2>
        <p className="mt-2 text-sm leading-7 opacity-95">{daily.text}</p>
        <div className="mt-4 rounded-2xl bg-white/15 p-3"><p className="text-[11px] opacity-80">سؤال للتفكير</p><p className="mt-1 text-sm font-semibold leading-6">{daily.reflection}</p></div>
        <button onClick={() => toggleFavorite(daily.id)} className="mt-4 flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold"><Bookmark size={15} fill={favorites.includes(daily.id) ? "currentColor" : "none"}/>{favorites.includes(daily.id) ? "أزيلت من المفضلة؟ اضغط للإزالة" : "احفظ الفكرة"}</button>
      </section>

      <section className="rounded-2xl border bg-card p-4 shadow-soft">
        <div className="flex items-center gap-2 text-primary"><Target size={18}/><h2 className="font-bold">خطوة اليوم</h2></div>
        <p className="mt-3 text-sm leading-7">{daily.action}</p>
        <button onClick={completeChallenge} disabled={completed} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary p-3 text-sm font-bold text-primary-foreground disabled:opacity-70">{completed ? <CheckCircle2 size={17}/> : <CheckCircle2 size={17}/>} {completed ? "أكملت خطوة اليوم" : "أنجزت خطوة اليوم"}</button>
      </section>

      <div className="flex items-center justify-between"><h2 className="font-bold">مكتبة الأفكار</h2><button onClick={() => setShowSaved((value) => !value)} className={`flex items-center gap-1 rounded-full border px-3 py-2 text-xs ${showSaved ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}><Bookmark size={14}/> {showSaved ? "عرض الكل" : `المفضلة (${favorites.length})`}</button></div>
      <div className="flex gap-2 overflow-x-auto pb-1">{(["الكل", "تطوير الذات", "العلاقات", "إدارة الضغوط", "التواصل"] as Topic[]).map((item) => <button key={item} onClick={() => { setTopic(item); setShowSaved(false); }} className={`shrink-0 rounded-full border px-3 py-2 text-xs ${topic === item ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}>{item}</button>)}</div>
      <div className="space-y-3">{visible.map((entry) => <article key={entry.id} className="rounded-2xl border bg-card p-4 shadow-soft"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">{entry.topic === "العلاقات" ? <HeartHandshake size={19}/> : entry.topic === "التواصل" ? <MessageCircleHeart size={19}/> : entry.topic === "إدارة الضغوط" ? <Brain size={19}/> : <Lightbulb size={19}/>}</span><div className="min-w-0 flex-1"><p className="text-[10px] font-semibold text-gold-deep">{entry.topic}</p><h3 className="mt-1 font-bold">{entry.title}</h3></div><button aria-label="حفظ في المفضلة" onClick={() => toggleFavorite(entry.id)} className="rounded-lg p-2 text-primary"><Bookmark size={17} fill={favorites.includes(entry.id) ? "currentColor" : "none"}/></button></div><p className="mt-3 text-sm leading-7 text-muted-foreground">{entry.text}</p><div className="mt-3 rounded-xl bg-muted/60 p-3"><p className="text-[10px] font-bold text-primary">جرّب اليوم</p><p className="mt-1 text-xs leading-6">{entry.action}</p></div></article>)}{visible.length === 0 && <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">لا توجد أفكار محفوظة في هذا العرض بعد.</p>}</div>

      <aside className="rounded-xl border border-gold/40 bg-gold-soft p-3 text-[11px] leading-6 text-gold-foreground">
        <b>تنويه حول المصدر:</b> الصورة المرسلة تعرّف بصفحة كريم الشاذلي فقط، ولا تعرض منشورات أو نصائح محددة يمكن توثيقها. لذلك فالمحتوى أعلاه صياغة أصلية من «دليل الطيبات» مستوحاة من موضوعات عامة مثل تطوير الذات والعلاقات والتعامل مع الضغوط، وليس اقتباسًا من الصفحة أو محتوى منسوبًا إليها. أرسل روابط المنشورات أو صورها لإضافة نصائح محددة مع توثيق مصدرها.
      </aside>
    </div>
  </div>;
}
