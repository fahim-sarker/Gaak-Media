# E-sport Tournaments — কীভাবে কাজ করে

এই ডকুমেন্টে পুরো প্রজেক্টের গঠন, Redux-এর ডেটা ফ্লো, লাইভ কাউন্টডাউন এবং রাউন্ডেড প্রোগ্রেস বার কীভাবে কাজ করে তা বিস্তারিতভাবে লেখা হয়েছে। কোড উদাহরণগুলো প্রকল্পের বর্তমান ফাইলের সাথে মিলিয়ে লেখা।

---

## ১. প্রজেক্টে কী আছে

| বিষয় | ব্যবহার |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind CSS v4 |
| State management | Redux Toolkit + React Redux |
| ভাষা | TypeScript |
| ছবি | `next/image`, placeholder হিসেবে `public/images/*.jpg` |

চালানোর কমান্ড:

```bash
npm run dev     # ডেভেলপমেন্ট সার্ভার
npm run build   # প্রোডাকশন বিল্ড
npm run start   # বিল্ড করা অ্যাপ চালানো
npm run lint    # ESLint চেক
```

---

## ২. ফোল্ডার স্ট্রাকচার

```text
app/
  layout.tsx           → HTML shell + StoreProvider + global CSS
  page.tsx             → পেজের মূল layout
  StoreProvider.tsx    → Redux Provider (client component)
  globals.css          → Tailwind import + ব্যাকগ্রাউন্ড
components/
  TournamentList/      → Redux থেকে ডেটা নিয়ে কার্ডের গ্রিড
  TournamentCard/      → একটি কার্ডের ভিজ্যুয়াল
  Countdown/           → লাইভ টাইমার + প্রোগ্রেস বার
  CarouselDots/        → কার্ডের নিচের ডট
lib/
  store.ts             → Redux store বানানোর ফাংশন ও টাইপ
  hooks.ts             → টাইপড useAppDispatch / useAppSelector
  features/tournaments/
    tournamentsSlice.ts → টুর্নামেন্ট ডেটা + reducer + selector
public/images/         → ডামি গেম আর্টওয়ার্ক
```

---

## ৩. পেজ রেন্ডার হওয়ার ধাপ

1. `app/layout.tsx` সার্ভারে রেন্ডার হয় এবং `<StoreProvider>` দিয়ে পুরো অ্যাপকে মুড়ে দেয়।
2. `StoreProvider` ক্লায়েন্ট কম্পোনেন্ট। এটি **একবার** Redux store তৈরি করে এবং `Provider`-এর মাধ্যমে সন্তানদের কাছে পৌঁছে দেয়।
3. `app/page.tsx` শুধু পেজের শেল। ভেতরে `<TournamentList />` আছে।
4. `TournamentList` ক্লায়েন্ট কম্পোনেন্ট, কারণ এটি Redux store থেকে ডেটা পড়ে।
5. `TournamentList` প্রতিটি টুর্নামেন্টের জন্য একটি `TournamentCard` রেন্ডার করে।
6. প্রতিটি কার্ডের ভেতরে `Countdown` কম্পোনেন্ট মাউন্ট হওয়ার পর টাইমার চালু করে।

সহজ প্রবাহ:

```text
layout.tsx
  └─ StoreProvider (Redux store)
       └─ page.tsx
            └─ TournamentList  ← useAppSelector
                 └─ TournamentCard (প্রতি টুর্নামেন্ট)
                      ├─ next/image
                      ├─ Countdown  ← প্রতি সেকেন্ডে আপডেট
                      ├─ Join Now
                      └─ CarouselDots
```

---

## ৪. Redux কীভাবে কাজ করে

### ৪.১ Store তৈরি — `lib/store.ts`

```ts
export const makeStore = () =>
  configureStore({
    reducer: {
      tournaments: tournamentsReducer,
    },
  });
```

- `makeStore` প্রতিবার নতুন store ফেরত দেয়।
- এখানে একটাই slice যুক্ত: `tournaments`।
- `RootState`, `AppStore`, `AppDispatch` — এই টাইপগুলো store থেকে স্বয়ংক্রিয়ভাবে বের করা হয়, তাই আলাদা করে টাইপ লিখতে হয় না।

### ৪.২ Store কোথায় তৈরি হয় — `app/StoreProvider.tsx`

```tsx
"use client";

import { useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/lib/store";

export default function StoreProvider({ children }) {
  const [store] = useState(makeStore);

  return <Provider store={store}>{children}</Provider>;
}
```

গুরুত্বপূর্ণ পয়েন্ট:

- `useState(makeStore)` শুধু প্রথম রেন্ডারে store বানায়। পরের রেন্ডারে একই store ব্যবহার হয়। ফলে store বারবার রিসেট হয় না।
- Server Component-এ store শেয়ার করলে একাধিক ইউজারের ডেটা মিশে যেতে পারে। তাই এখানে ক্লায়েন্টে store তৈরি করা হয়েছে।
- `Provider` React Redux-এর context। এর নিচের যেকোনো client component store অ্যাক্সেস করতে পারে।

### ৪.৩Slice — `lib/features/tournaments/tournamentsSlice.ts`

Slice-এ তিনটি জিনিস থাকে:

1. **State-এর টাইপ ও শুরুর ডেটা**

```ts
export interface Tournament {
  id: string;
  title: string;
  game: string;
  image: string;
  durationMs: number;
  joinUrl: string;
}

export interface TournamentsState {
  items: Tournament[];
}
```

2. **Reducer**

```ts
const tournamentsSlice = createSlice({
  name: "tournaments",
  initialState,
  reducers: {
    setTournaments(state, action: PayloadAction<Tournament[]>) {
      state.items = action.payload;
    },
  },
});
```

- `setTournaments` দিয়ে পুরো লিস্ট একবারে বদলানো যায়।
- Redux Toolkit ভেতরে Immer ব্যবহার করে, তাই `state.items = ...` সরাসরি লেখা যায়; আলাদা করে copy বানাতে হয় না।
- এখন UI শুধু পড়ছে, তাই এই action এখনো কোথাও ডাকা হয়নি। ভবিষ্যতে API থেকে ডেটা এলে এটাই ব্যবহার করবেন।

3. **Actions ও Selector**

```ts
export const { setTournaments } = tournamentsSlice.actions;

export const selectTournaments = (state: {
  tournaments: TournamentsState;
}) => state.tournaments.items;
```

Selector হলো store থেকে ডেটা বেছে নেওয়ার ফাংশন। `state.tournaments.items` মানে `tournaments` slice-এর ভেতরের `items` অ্যারে।

### ৪.৪ টাইপড Hook — `lib/hooks.ts`

```ts
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

সাধারণ `useSelector`/`useDispatch`-এর বদলে এগুলো ব্যবহার করলে TypeScript নিজেই সঠিক টাইপ জানে। ডেটা পাঠাতে `useAppDispatch`, পড়তে `useAppSelector`।

### ৪.৫ UI-তে ডেটা পড়া — `TournamentList.tsx`

```tsx
"use client";

const tournaments = useAppSelector(selectTournaments);

return (
  <section className="...">
    {tournaments.map((tournament) => (
      <TournamentCard key={tournament.id} tournament={tournament} />
    ))}
  </section>
);
```

Redux ডেটা ফ্লো:

```text
initialState / API response
        ↓
   store (reducer)
        ↓
useAppSelector(selectTournaments)
        ↓
   TournamentList
        ↓
   TournamentCard + Countdown
```

### ৪.৬ ভবিষ্যতে ডেটা বদলাতে চাইলে

```tsx
const dispatch = useAppDispatch();

dispatch(
  setTournaments([
    {
      id: "new-cup",
      title: "E-sport Tournaments",
      game: "New Cup",
      image: "/images/new-cup.jpg",
      durationMs: 2 * 24 * 60 * 60 * 1000,
      joinUrl: "/join/new-cup",
    },
  ]),
);
```

---

## ৫. লাইভ কাউন্টডাউন কীভাবে কাজ করে

ফাইল: `components/Countdown/Countdown.tsx`

### ৫.১ Props

```ts
interface CountdownProps {
  durationMs: number; // মাউন্ট হওয়ার সময় কত সময় বাকি
  className?: string;
}
```

### ৫.২ শুরুর অবস্থা

```ts
const [remaining, setRemaining] = useState<Remaining | null>(null);
```

প্রথমে `null` রাখা হয়েছে। সার্ভার ও ক্লায়েন্টের প্রথম রেন্ডারে `EMPTY` (সব শূন্য) দেখানো হয়। এর কারণ:

- সার্ভারে `Date.now()` চালালে build/server-এর সময়ের ভিত্তিতে ভিন্ন মান আসতে পারে।
- ক্লায়েন্টে প্রথম রেন্ডারে ভিন্ন মান এলে React hydration mismatch দেয়।
- তাই আসল সময় শুধু `useEffect`-এর ভেতরে, অর্থাৎ ব্রাউজারে মাউন্ট হওয়ার পর হিসাব করা হয়।

### ৫.৩ টাইমার চালু হওয়া

```ts
useEffect(() => {
  const deadline = Date.now() + durationMs;
  const tick = () => setRemaining(getRemaining(deadline));

  tick(); // সাথে সাথে একবার
  const interval = window.setInterval(tick, 1000);

  return () => window.clearInterval(interval);
}, [durationMs]);
```

ধাপে ধাপে:

1. কম্পোনেন্ট মাউন্ট হলে `deadline = এখন + durationMs`।
2. `tick()` সঙ্গে সঙ্গে একবার চলে, যাতে ১ সেকেন্ড অপেক্ষা না করতে হয়।
3. প্রতি ১ সেকেন্ডে (`1000ms`) আবার `tick()` চলে।
4. কম্পোনেন্ট unmount হলে বা `durationMs` বদলালে `clearInterval` দিয়ে টাইমার বন্ধ হয়। এটি মেমরি লিক আটকায়।
5. `durationMs` ব্যবহার করা হয়েছে, কোনো নির্দিষ্ট timestamp নয়। তাই প্রতিবার পেজ খুললে টাইমার সেই মুহূর্ত থেকে শুরু হয়। ডেমো/ডিজাইনের জন্য এটি সহজ, কিন্তু আসল ইভেন্টের জন্য নিচের “সীমাবদ্ধতা” অংশ দেখুন।

### ৫.৪ সময় হিসাব

```ts
const DAY_MS = 86_400_000; // ১ দিন = ৮৬,৪০০,০০০ ms

function getRemaining(deadline: number): Remaining {
  const diff = Math.max(0, deadline - Date.now());

  return {
    days: Math.floor(diff / DAY_MS),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1_000) % 60,
  };
}
```

- `deadline - Date.now()` = বাকি থাকা মিলিসেকেন্ড।
- `Math.max(0, ...)` নিশ্চিত করে সময় শেষ হলে ঋণাত্মক মান না আসে।
- প্রতিটি একক আগের বড় একক বাদ দিয়ে `%` দিয়ে বের করা হয়। যেমন ঘণ্টা বের করার সময় দিনগুলো `% 24` দিয়ে বাদ যায়।
- দিন দুটি ডিজিটে দেখানো হয়: `String(value.days).padStart(2, "0")` → `05`, `03` ইত্যাদি।

### ৫.৫ কোন ইউনিট কখন দেখায়

```ts
const value = remaining ?? EMPTY;
```

`remaining` `null` থাকা অবস্থায় (server/first render) সব `00` দেখায়। Effect চলার পর আসল মান বসে।

চারটি বক্স:

| বক্স | মান | লেবেল |
| --- | --- | --- |
| ১ | `days` (২ ডিজিট) | Days |
| ২ | `hours` | Hours |
| ৩ | `minutes` | Minutes |
| ৪ | `seconds` | Second |

### ৫.৬ Accessibility

```tsx
role="timer"
aria-label={`Tournament ends in ${value.days} days, ...`}
```

স্ক্রিন রিডার পুরো বাকি সময় একসাথে পড়তে পারে। `suppressHydrationWarning` দেওয়া আছে, কারণ ক্লায়েন্টে মান পরিবর্তন স্বাভাবিক।

---

## ৬. প্রোগ্রেস বার কীভাবে কাজ করে

একই ফাইলে, প্রতিটি কাউন্টডাউন বক্সের নিচে একটি সরু রাউন্ডেড বার আছে।

### ৬.১ বক্সের ভেতরের গঠন

```tsx
<span className="relative flex h-[46px] w-full items-center justify-center overflow-hidden rounded-[9px] ...">
  <span className="relative z-[1] tabular-nums">{unit.value}</span>

  {/* track */}
  <span className="absolute inset-x-[5px] bottom-[5px] h-1 overflow-hidden rounded-full bg-white/20">
    {/* fill */}
    <span
      className="block h-full rounded-full bg-[linear-gradient(90deg,#b98ee6_0%,#ffffff_100%)] shadow-[0_0_8px_rgba(222,198,255,0.85)] transition-[width] duration-[400ms] ease-linear"
      style={{
        width: `${unit.progress * 100}%`,
        borderRadius: "9999px",
      }}
    />
  </span>
</span>
```

দুটি স্তর:

1. **Track** — পুরো বারের পেছনের হালকা সাদা (`bg-white/20`) পিল।
   - `inset-x-[5px] bottom-[5px]` → বক্সের দুই পাশ ও নিচ থেকে ৫px ভেতরে।
   - `h-1` → ৪px উচ্চতা।
   - `rounded-full` → দুই প্রান্ত সম্পূর্ণ গোল।
   - `overflow-hidden` → ভেতরের fill ট্র্যাকের গোলাকার আকৃতির বাইরে বের হতে পারে না।
2. **Fill** — ভেতরের গ্র্যাডিয়েন্ট বার।
   - `width` ইনলাইন স্টাইলে শতাংশ হিসেবে বসে।
   - `rounded-full` + `borderRadius: "9999px"` → যেকোনো প্রস্থে দুই প্রান্ত গোল থাকে। ইনলাইন স্টাইলটি বাড়তি নিশ্চয়তা, যাতে কোনো অবস্থায় স্কয়ার এজ না দেখায়।
   - `transition-[width] duration-[400ms] ease-linear` → প্রস্থ বদলালে ৪০০ms ধরে মসৃণভাবে অ্যানিমেট হয়।
   - `shadow-[0_0_8px_...]` → হালকা গ্লো।

### ৬.২ প্রতিটি বারের progress হিসাব

```ts
const totalDays = Math.max(1, Math.ceil(durationMs / DAY_MS));

const units = [
  {
    label: "Days",
    value: String(value.days).padStart(2, "0"),
    progress: Math.min(1, (value.days + value.hours / 24) / totalDays),
  },
  {
    label: "Hours",
    value: String(value.hours),
    progress: value.hours / 24,
  },
  {
    label: "Minutes",
    value: String(value.minutes),
    progress: value.minutes / 60,
  },
  {
    label: "Second",
    value: String(value.seconds),
    progress: value.seconds / 60,
  },
];
```

এখানে গুরুত্বপূর্ণ: বারটি **অতীতের কতটা শেষ হয়েছে** তা নয়, বরং **বর্তমান ইউনিটে কতটুকু বাকি আছে** তা দেখায়।

- **Days:** `(days + hours/24) / totalDays`
  - `totalDays` = মোট কত দিনের ডিউরেশন (`ceil`, কমপক্ষে ১)।
  - ঘণ্টাকে ভগ্নাংশ হিসেবে দিনের সাথে যোগ করা হয়, যাতে দিন কমার সাথে বার মসৃণভাবে কমে।
  - `Math.min(1, ...)` নিশ্চিত করে ১০০%-এর বেশি না হয়।
- **Hours:** `hours / 24` → ২৩ ঘণ্টা বাকি থাকলে প্রায় ৯৬%।
- **Minutes:** `minutes / 60`
- **Seconds:** `seconds / 60`

সময় যত কমে, মানও কমে, ফলে বার ছোট হতে থাকে। ইউনিট রিসেট হলে (যেমন ৫৯ সেকেন্ড → ০ সেকেন্ড, তারপর মিনিট কমে) বার সেই অনুযায়ী লাফ দেয়। এটি প্রতি সেকেন্ডে নতুন করে হিসাব হয়।

### ৬.৩ অ্যানিমেশন কীভাবে দেখা যায়

`remaining` প্রতি সেকেন্ডে আপডেট হয় → `progress` বদলায় → fill-এর `width` বদলায় → CSS transition ৪০০ms ধরে সেটি মসৃণভাবে দেখায়। টাইমার বন্ধ হলে (unmount) কোনো আপডেট হয় না।

---

## ৭. কার্ডের বাকি অংশ

- **ছবি:** `next/image`-এর `fill` মোড। ভেতরের `aspect-[1/1.02]` বক্সের সাথে মাপ ঠিক থাকে। `sizes` ব্রেকপয়েন্ট অনুযায়ী সঠিক ইমেজ সাইজ লোড করায়।
- **ওভারলে:** নিচের দিকে গাঢ় গ্র্যাডিয়েন্ট, যাতে সাদা কাউন্টডাউন পড়া যায়।
- **Join Now:** সাধারণ `<a>` ট্যাগ, `joinUrl` থেকে লিংক নেয়। ডামি ডেটায় `#join-...` আছে; আসল লিংক বসালেই কাজ করবে।
- **CarouselDots:** ৪টি ডট, প্রথমটি সক্রিয়। এখন এটি শুধু ভিজ্যুয়াল; ডেটার সাথে সংযুক্ত নয়।

---

## ৮. Responsive layout

`TournamentList`-এ Tailwind গ্রিড:

| স্ক্রিন | কলাম | সর্বোচ্চ প্রস্থ |
| --- | --- | --- |
| মোবাইল (< 768px) | ১ | 420px |
| ট্যাবলেট/ডেস্কটপ (≥ 768px) | ২ | 860px |
| বড় ডেস্কটপ (≥ 1024px) | ৩ | 1120px |

কার্ডের ভেতরের padding, ফন্ট সাইজ, কাউন্টডাউন বক্সের উচ্চতা (`h-[46px]` → `md:h-[50px]`) সবই Tailwind ব্রেকপয়েন্ট দিয়ে মানিয়ে নেওয়া।

---

## ৯. ডামি ছবি ও ডেটা বদলানো

### ছবি

`public/images/`-এ থাকা ফাইলগুলো একই নামে রিপ্লেস করুন:

```text
public/images/knight.jpg
public/images/mlbb.jpg
public/images/pubg.jpg
```

অথবা নতুন নাম দিলে slice-এর `image` পাথ বদলান।

### টুর্নামেন্টের সময়

```ts
durationMs: duration(5, 6, 12, 45), // ৫ দিন ৬ ঘণ্টা ১২ মিনিট ৪৫ সেকেন্ড
```

`duration` হেল্পার দিন, ঘণ্টা, মিনিট, সেকেন্ডকে মিলিসেকেন্ডে রূপান্তর করে।

### আসল ইভেন্টের শেষ সময় ব্যবহার করতে চাইলে

বর্তমানে টাইমার **পেজ খোলার মুহূর্ত থেকে** গণনা শুরু হয়। নির্দিষ্ট শেষ সময় (যেমন ২০২৬-১২-১০ রাত ৮টা) থেকে গণনা করতে চাইলে:

1. slice-এ `durationMs`-এর বদলে `endsAt: string` (ISO তারিখ) রাখুন।
2. `Countdown`-এ `deadline = new Date(endsAt).getTime()` করুন।
3. `remaining = getRemaining(deadline)` হিসাব করুন।

তাহলে সব ইউজার একই সময় দেখবে। তবে server-render-এ সময় না দেখিয়ে `null`/placeholder রাখার কৌশল একই থাকবে, নাহলে hydration mismatch হবে।

---

## ১০. কিছু টেকনিক্যাল সিদ্ধান্ত ও কারণ

| সিদ্ধান্ত | কারণ |
| --- | --- |
| `cacheComponents: false` (`next.config.ts`) | Redux-এর `configureStore` ভেতরে `Math.random()` ব্যবহার করে। Next 16-এর Cache Components প্রিরেন্ডার চেক সেটি গ্রহণ করে না। পেজ সম্পূর্ণ static, তাই সাধারণ রেন্ডারিং রাখা হয়েছে। |
| store `useState` দিয়ে তৈরি | React 19-এ render-এর সময় `ref` পড়া lint-এ নিষিদ্ধ; `useState` প্রতিটি client mount-এ একটাই store দেয়। |
| countdown-এ `null` initial state | SSR ও প্রথম client render একই রাখে, hydration mismatch এড়ায়। |
| deadline client-এ তৈরি | build-time বা server-time-এর বদলে ইউজারের ব্রাউজারের বর্তমান সময় ব্যবহার হয়। |
| progress-এ inline `borderRadius` | Tailwind ক্লাসের সাথে বাড়তি নিশ্চয়তা, যাতে fill সব সময় পিল-আকৃতির থাকে। |
| CSS Modules বাদ, Tailwind v4 | পুরো স্টাইল utility class-এ, আলাদা `.module.css` নেই। |

---

## ১১. ভবিষ্যতে যা যোগ করা যায়

- `setTournaments` দিয়ে API/backend থেকে লাইভ ডেটা আনা।
- প্রতিটি টুর্নামেন্টের জন্য আলাদা `endsAt` তারিখ, যাতে পেজ রিফ্রেশ করলেও টাইমার রিসেট না হয়।
- `CarouselDots`-কে আসল স্লাইডার/ক্যারোসেলের সাথে সংযুক্ত করা।
- কাউন্টডাউন শেষ হলে “Registration Closed” অবস্থা দেখানো।
- সময় শেষ হলে স্বয়ংক্রিয়ভাবে `Join Now` বাটন disable করা।

---

সংক্ষেপে: **Redux** টুর্নামেন্টের ডেটা ধরে রাখে, **TournamentList** সেটি পড়ে কার্ড তৈরি করে, **Countdown** প্রতি সেকেন্ডে বাকি সময় হিসাব করে, এবং প্রতিটি ইউনিটের বাকি অংশ অনুযায়ী **রাউন্ডেড প্রোগ্রেস বার** এর প্রস্থ বদলায়।
