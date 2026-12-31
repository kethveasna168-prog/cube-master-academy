# Cube Master Academy

## ដំឡើង និងសាកល្បង
1. ដំឡើង Node.js កំណែ LTS ពី https://nodejs.org
2. Extract ZIP រួចបើក folder `cube-master-academy` (folder ដែលមាន `package.json`)
3. បើក Terminal ក្នុង folder នោះ (Windows: វាយ `cmd` ក្នុង address bar រួចចុច Enter)
4. វាយម្ដងមួយបន្ទាត់៖
       npm install
       npm test
       npm run build
       npm run dev
5. បើក link http://localhost:5173 ។ បញ្ឈប់ដោយចុច Ctrl+C

## Deploy
1. បង្កើត account នៅ https://github.com រួចចុច New repository
2. ចុច "uploading an existing file" ហើយអូស file ទាំងអស់ចូល (កុំដាក់ node_modules) រួច Commit
3. ចូល https://vercel.com ដោយ GitHub → Add New → Project → Import
4. Framework: Vite, Build: `npm run build`, Output: `dist` → Deploy

Vercel Hobby សម្រាប់តែការប្រើផ្ទាល់ខ្លួនមិនរកកម្រៃ។
