import { GoogleGenAI, Type, Schema } from "@google/genai";
import { BAStats, AnalysisResult, ClusterDefinition, ClusteredBA } from '../types';

// Initialize Gemini Client
// Note: process.env.API_KEY is injected by Vite/Vercel at build/runtime
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeAndCluster = async (data: BAStats[]): Promise<AnalysisResult> => {
  const modelId = "gemini-2.5-flash"; // Use Flash for speed and efficiency with larger context

  // Optimization: If data is too large, sample or summarize before sending.
  // For this demo, we take top 200 BAs by volume + random sample to define clusters
  // then we might map the rest locally, or if small enough, send all.
  // Here we will send a simplified version of the dataset to Gemini to get the CLUSTERS definitions,
  // and ask Gemini to assign IDs.

  const simpleData = data.map(d => ({
    id: d.id,
    amt: Math.round(d.totalAmount),
    cnt: d.transactionCount,
    avg: Math.round(d.avgAmount)
  }));

  // Construct Prompt
  const prompt = `
    ฉันมีข้อมูลธุรกรรมของ Business Areas (BA) จำนวน ${data.length} รายการ
    นี่คือตัวอย่างข้อมูล (JSON): ${JSON.stringify(simpleData.slice(0, 150))}... (และอื่นๆ)
    
    งานของคุณคือ:
    1. วิเคราะห์พฤติกรรมการใช้จ่าย (Amount, Frequency, Average)
    2. จัดกลุ่ม (Cluster) BA เหล่านี้ออกเป็น 3 กลุ่มที่ชัดเจน (เช่น High Spender, Frequent Small Buyer ฯลฯ)
    3. ส่งคืนผลลัพธ์เป็น JSON ตาม Schema ที่กำหนด
    4. ต้องระบุว่า BA แต่ละตัว (จาก ID ที่ให้ไป) อยู่กลุ่มไหน
    
    ข้อกำหนด:
    - ชื่อกลุ่ม (name) และคำอธิบาย (description) ต้องเป็นภาษาไทย
    - สร้างสี (color) สำหรับแสดงผลกราฟ (Hex code)
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING, description: "ภาพรวมการวิเคราะห์ข้อมูลเป็นภาษาไทย" },
      clusters: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            criteria: { type: Type.STRING },
            color: { type: Type.STRING },
            assigned_ba_ids: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of BA IDs belonging to this cluster"
            }
          },
          required: ["id", "name", "description", "color", "assigned_ba_ids"]
        }
      }
    },
    required: ["summary", "clusters"]
  };

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "คุณคือ Data Scientist ผู้เชี่ยวชาญด้าน Customer Segmentation วิเคราะห์ข้อมูลการเงิน",
      },
    });

    const resultJSON = JSON.parse(response.text || "{}");
    
    // Process response to merge back with original data
    const clusters = resultJSON.clusters as any[];
    const summary = resultJSON.summary;

    // Create a map for O(1) lookup
    const baClusterMap = new Map<string, { id: number, name: string }>();
    
    clusters.forEach(c => {
      c.assigned_ba_ids.forEach((baId: string) => {
        baClusterMap.set(baId, { id: c.id, name: c.name });
      });
    });

    // Merge logic: Map original data to clusters. 
    // NOTE: If Gemini didn't return ALL IDs (due to token limit truncation in input/output),
    // we use a heuristic based on the cluster criteria (simplification for this demo: assign to nearest centroid or 'Unclassified').
    // For simplicity in this robust demo, we mark unassigned as Cluster 0 (Unclassified).
    
    const clusteredData: ClusteredBA[] = data.map(item => {
      const assignment = baClusterMap.get(item.id);
      return {
        ...item,
        clusterId: assignment ? assignment.id : 0,
        clusterName: assignment ? assignment.name : "Unclassified/General"
      };
    });

    // Ensure Cluster 0 exists in definitions if we have unclassified items
    const finalClusters: ClusterDefinition[] = clusters.map((c: any) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      color: c.color,
      criteria: c.criteria
    }));

    if (clusteredData.some(d => d.clusterId === 0)) {
        finalClusters.push({
            id: 0,
            name: "Unclassified",
            description: "ข้อมูลที่ไม่ถูกจัดกลุ่ม หรืออยู่นอกเหนือเกณฑ์หลัก",
            color: "#94a3b8",
            criteria: "N/A"
        });
    }

    return {
      clusters: finalClusters,
      data: clusteredData,
      summary
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("ไม่สามารถวิเคราะห์ข้อมูลได้ กรุณาตรวจสอบ API Key หรือรูปแบบข้อมูล");
  }
};
