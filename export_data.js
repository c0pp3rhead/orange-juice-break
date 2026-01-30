import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import fs from 'fs';

// --- YOUR FIREBASE CONFIG ---
const firebaseConfig = {
  apiKey: "AIzaSyAwW0wJKrtd5SmzrKKGLvpeX6rCdf9SoIM",
  authDomain: "orangejuicebreak-23773.firebaseapp.com",
  projectId: "orangejuicebreak-23773",
  storageBucket: "orangejuicebreak-23773.firebasestorage.app",
  messagingSenderId: "519322173974",
  appId: "1:519322173974:web:2dbcd4534f4add67c66b37"
};

// Initialize connection
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const appId = 'production-v1'; // The ID used in your live app

async function exportData() {
  console.log("🍊 Connecting to OrangeJuiceBreak Database...");
  
  try {
    // 1. Fetch all documents from the forecasts collection
    const querySnapshot = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'ojb_forecasts'));
    
    if (querySnapshot.empty) {
      console.log("No data found! Has the app generated a daily forecast yet?");
      return;
    }

    console.log(`✅ Found ${querySnapshot.size} daily batches. Processing...`);

    // 2. Define CSV Headers
    const headers = ['Date', 'Horizon', 'Asset_Ticker', 'Asset_Name', 'Prediction', 'Direction', 'Confidence', 'Generated_At'];
    let csvContent = headers.join(',') + '\n';

    // 3. Process every day of data
    let recordCount = 0;
    
    querySnapshot.forEach((doc) => {
      const dayData = doc.data();
      const date = doc.id; // YYYY-MM-DD

      // Loop through the 4 strategies (DECADE, YEAR, WEEK, DAY)
      ['DECADE', 'YEAR', 'WEEK', 'DAY'].forEach(horizon => {
        if (dayData[horizon]) {
          const item = dayData[horizon];
          
          // Construct CSV row
          const row = [
            date,
            horizon,
            item.assetId,
            `"${item.assetName}"`, // Quote name in case of commas
            item.prediction, // e.g. "+12.5%"
            item.direction,
            item.confidence,
            item.generatedAt
          ];
          
          csvContent += row.join(',') + '\n';
          recordCount++;
        }
      });
    });

    // 4. Write to file
    const filename = `ojb_export_${new Date().toISOString().split('T')[0]}.csv`;
    fs.writeFileSync(filename, csvContent);

    console.log(`🎉 Success! Exported ${recordCount} forecasts to: ${filename}`);
    console.log(`📂 You can now open this file in Excel or Google Sheets.`);
    
  } catch (error) {
    console.error("❌ Error exporting data:", error);
  }
}

exportData();