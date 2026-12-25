# NEO 0.3.0 • বাংলা যাত্রার খাতা

ZIP extract করে ui/index.html খুললে ব্রাউজারে ব্যবহার করা যায়। একই ব্রাউজার প্রোফাইল ও ফাইলের অবস্থান রাখুন। স্থায়ী ব্যবহারে extension বা desktop বেছে নিন।

## Windows desktop

Node.js 22 বা 24 ও npm সহ Windows-এ package.json থাকা ফোল্ডারে Terminal খুলুন। প্রথমবার ইন্টারনেট প্রয়োজন।

```
npm ci
npm start
```

অ্যাপ বন্ধ করে Windows installer বানাতে চালান `npm run dist`। আউটপুট dist ফোল্ডারে যাবে। এই প্যাকেজে তৈরি EXE নেই।

## Chrome অথবা Edge

chrome://extensions অথবা edge://extensions খুলে Developer mode চালু করুন। Load unpacked থেকে ui ফোল্ডারটি বেছে নিন। Toolbar থেকে NEO খুলুন।

## ব্যবহার

স্টেশন ও যাত্রী লিখে তারিখ বেছে সেভ করুন। ট্রেন ও PNR দিলে ইংরেজি অঙ্ক ব্যবহার করুন। IRCTC লিঙ্কে নিজে ট্রেন খুঁজুন ও বুকিং করুন। রেকর্ডের অবস্থা নিজে আপডেট করুন। প্রিন্ট কপি যাত্রার টিকিট নয়।

রেকর্ড localStorage-এ থাকে। ব্যাকআপ ও রেকর্ড এনক্রিপ্ট করা নেই। শেয়ার করা কম্পিউটারে ব্যক্তিগত তথ্য রাখবেন না। ব্রাউজার ডেটা মোছা বা extension সরানোর আগে ব্যাকআপ নিন। আলাদা সংস্করণের মধ্যে JSON দিয়ে স্থানান্তর করুন। ইমপোর্ট একই ID-র পুরনো তথ্য বদলায় না। একবারে সর্বোচ্চ ৫ MB। একসঙ্গে একটি উইন্ডো ব্যবহার করুন।

## IRCTC ও ম্যানুয়াল CAPTCHA

উপরের CAPTCHA বাটন অথবা যাত্রার কার্ড থেকে IRCTC খুলুন। ব্রাউজারে www.irctc.co.in ঠিকানা দেখে নিন। CAPTCHA চাইলে সাইটেই পূরণ করুন। NEO সেশন পড়ে না, সাইটে তথ্য পাঠায় না এবং যাচাই বা বুকিংয়ের ফল নিজে শনাক্ত করে না। ফিরে এসে প্রয়োজনে রেকর্ডে PNR ও অবস্থা আপডেট করুন।

## 0.3 • নতুন সুবিধা

- সংরক্ষিত রেকর্ড থেকে যাত্রী বেছে যোগ করুন। একই নাম ও বয়সের লাইন একবার দেখায়। বয়স যাচাই করুন। সব সংশ্লিষ্ট রেকর্ড মুছে দিলে নামটি তালিকা থেকেও চলে যাবে।
- কপি দিয়ে নতুন যাত্রা শুরু করুন। তারিখ, PNR, ভাড়া ও নোট আবার দিন।
- ইতিহাসে এই সংস্করণে রেকর্ড সেভের সময় থেকে স্ট্যাটাস পরিবর্তন দেখা যায়। রেকর্ড মুছলে ইতিহাসও মুছে যায়।
- তারিখ ও অবস্থা অনুযায়ী ফিল্টার করে CSV নিন। মোট ভাড়ায় বাতিল ছাড়া খসড়াসহ সব দৃশ্যমান রেকর্ড ধরা হয়। এটি আদায় করা টাকার হিসাব নয়।
- 0.2 থেকে নতুন ফোল্ডারে যাওয়ার আগে JSON ব্যাকআপ নিন। নতুন সংস্করণে ইমপোর্ট করুন। CSV শুধু রিপোর্ট।

## Development

Run npm ci, npx playwright install chromium, then npm test. The smoke test uses synthetic records and checks the shared UI in Chromium. To use a local Chromium binary set CHROME_PATH. Electron entry point is main.cjs. Extension entry point is ui/worker.js. Both load ui/index.html and ui/app.js.

Run Actions → Windows installer → Run workflow. Download the unsigned installer artifact after a successful build. Publishing is disabled in the workflow. Keep all customer records, downloads and backups out of Git.

MIT applies to this project's original code. Third-party packages retain their own licenses. This software is independent of IRCTC.

## Migration

Export JSON from Rail Desk before switching to NEO. Import it in NEO and check the records before removing the old app. Desktop and extension storage are separate.
