# 📊 Mumbai House Price Trend Visualization (Final Integrated Version)

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import os

# === Load dataset ===
df = pd.read_csv("mumbai_house_cleaned_processed.csv")

print("Dataset Shape:", df.shape)
print("Columns:", list(df.columns))
print("Missing Values:\n", df.isnull().sum())

# === Set style ===
sns.set(style="whitegrid", palette="pastel", font_scale=1.1)

# === Ensure images save in same folder ===
output_dir = os.path.dirname(os.path.abspath(__file__))

# ---------- 1️⃣ PRICE vs LOCALITY ----------
plt.figure(figsize=(14,6))
avg_price_loc = df.groupby('locality')['price'].mean().sort_values(ascending=False).head(20)
sns.barplot(x=avg_price_loc.values, y=avg_price_loc.index)
plt.title("Average Price vs Top 20 Localities in Mumbai")
plt.xlabel("Average Price (₹)")
plt.ylabel("Locality")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "price_vs_locality.png"))
plt.close()

# ---------- 2️⃣ HEATMAP ----------
plt.figure(figsize=(10,6))
sns.heatmap(df.corr(numeric_only=True), annot=True, cmap="coolwarm", fmt=".2f")
plt.title("Correlation Heatmap of Numeric Features")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "correlation_heatmap.png"))
plt.close()

# ---------- 3️⃣ PRICE vs AGE ----------
plt.figure(figsize=(10,5))
sns.boxplot(x='age', y='price', data=df)
plt.title("Price vs Age of Property")
plt.xlabel("Age (Years)")
plt.ylabel("Price (in lakhs)")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "price_vs_age.png"))
plt.close()

# ---------- 4️⃣ PRICE vs AREA ----------
plt.figure(figsize=(10,5))
sns.scatterplot(data=df, x='area', y='price', hue='locality', alpha=0.7, legend=False)
plt.title("Price vs Area of Property")
plt.xlabel("Area (sq ft)")
plt.ylabel("Price (in lakhs)")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "price_vs_area.png"))
plt.close()

# ---------- 5️⃣ PRICE DISTRIBUTION ----------
plt.figure(figsize=(10,5))
sns.histplot(df['price'], kde=True, bins=40, color='teal')
plt.title("Distribution of House Prices")
plt.xlabel("Price (in lakhs)")
plt.ylabel("Count")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "price_distribution.png"))
plt.close()

# ---------- 6️⃣ PRICE vs BEDROOMS ----------
plt.figure(figsize=(8,5))
sns.boxplot(x='bedroom_num', y='price', data=df)
plt.title("Price vs Number of Bedrooms")
plt.xlabel("Bedrooms")
plt.ylabel("Price (in lakhs)")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "price_vs_bedrooms.png"))
plt.close()

# ---------- 7️⃣ PRICE vs BATHROOMS ----------
plt.figure(figsize=(8,5))
sns.boxplot(x='bathroom_num', y='price', data=df)
plt.title("Price vs Number of Bathrooms")
plt.xlabel("Bathrooms")
plt.ylabel("Price (in lakhs)")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "price_vs_bathrooms.png"))
plt.close()

# ---------- 8️⃣ PRICE vs FURNISHING ----------
plt.figure(figsize=(8,5))
sns.boxplot(x='furnished', y='price', data=df)
plt.title("Price vs Furnishing Type")
plt.xlabel("Furnishing Type")
plt.ylabel("Price (in lakhs)")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "price_vs_furnishing.png"))
plt.close()

# ---------- 9️⃣ PRICE vs PROPERTY TYPE ----------
plt.figure(figsize=(10,5))
sns.boxplot(x='property_type', y='price', data=df)
plt.title("Price vs Property Type")
plt.xlabel("Property Type")
plt.ylabel("Price (in lakhs)")
plt.xticks(rotation=45)
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "price_vs_property_type.png"))
plt.close()

print("✅ All visualizations generated and saved successfully in the same folder!")
