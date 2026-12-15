# Viva Questions & Answers — Market Basket Analytics Using Apriori Algorithm

A beginner-friendly preparation guide for B.Tech academic evaluation and viva voce.

---

### Q1. What is Market Basket Analysis (MBA) in simple words?
**Answer:**  
Market Basket Analysis is a data mining technique used by supermarkets and e-commerce platforms to discover which products customers tend to buy together in the same shopping trip (basket). For example, if many shoppers who buy `sausage` and `yogurt` also buy `whole milk`, the store can use that insight for store layout, combo offers, and product recommendations.

---

### Q2. What is Association Rule Mining?
**Answer:**  
Association Rule Mining finds `IF -> THEN` relationships inside large transaction datasets. A rule is written as `A -> B`, where `A` is the **antecedent** (items already in the cart) and `B` is the **consequent** (item likely to be added next).

---

### Q3. How does the Apriori Algorithm work?
**Answer:**  
Apriori works in two main steps:
1. **Find Frequent Itemsets:** Start with single items (`k=1`) that meet the `min_support` threshold, then join them to form 2-item sets (`k=2`), 3-item sets (`k=3`), and so on, pruning any candidate whose subset is infrequent.
2. **Generate Association Rules:** From each frequent multi-item set, create `A -> B` rules that satisfy the `min_confidence` threshold.

Its core optimization is the **Apriori Property (Downward Closure Principle)**: *"If an itemset is frequent, all of its subsets must also be frequent; conversely, if an itemset is infrequent, none of its supersets can be frequent."*

---

### Q4. Explain Support, Confidence, and Lift with formulas.
**Answer:**  
Let $N$ be total transactions:
- **Support$(A \to B) = \frac{\text{Transactions containing both } A \text{ and } B}{N}$**  
  *Meaning:* How common the combination is across the entire store.
- **Confidence$(A \to B) = \frac{\text{Support}(A \cup B)}{\text{Support}(A)} = P(B \mid A)$**  
  *Meaning:* Out of everyone who bought $A$, what fraction also bought $B$?
- **Lift$(A \to B) = \frac{\text{Confidence}(A \to B)}{\text{Support}(B)}$**  
  *Meaning:* How much more likely $A$ and $B$ are bought together compared to random independent chance.
  - `Lift > 1`: Positive association (bought together more than chance)
  - `Lift = 1`: Independent (no real relationship)
  - `Lift < 1`: Negative association (substitutes / rarely bought together)

---

### Q5. Why is Lift more reliable than Confidence alone?
**Answer:**  
If a product like `whole milk` is already very popular (15.79% of all baskets in our dataset), a rule `X -> whole milk` can have high Confidence simply because almost everyone buys milk anyway. **Lift** divides Confidence by `Support(whole milk)`, removing that popularity bias and showing whether `X` genuinely increases the likelihood of buying `whole milk`.

---

### Q6. Describe your dataset and how you formed shopping baskets.
**Answer:**  
We used the public **Groceries Dataset** (`groceries_dataset.csv`), containing **38,765** raw rows and 3 columns: `Member_number`, `Date`, and `itemDescription`. Because each row records one item bought by a customer on a given date, we grouped rows by `(Member_number, Date)` to construct a unique `Transaction_ID`, producing **14,963 shopping baskets** across **3,898 customers** and **167 unique products**.

---

### Q7. What data cleaning steps did you perform and why?
**Answer:**  
1. Checked for missing/null values (0 found) and blank item descriptions (0 found).
2. Stripped extra whitespace and standardized `itemDescription` to lowercase.
3. Parsed `Date` (`DD-MM-YYYY`) into calendar features (`Year`, `Month`, `Day_of_Week`) for temporal EDA.
4. Removed **759 duplicate `(Transaction_ID, itemDescription)` rows** because Apriori uses binary presence/absence (`True`/`False`) in each basket rather than item quantity. Remaining clean rows: **38,006**.

---

### Q8. What is `TransactionEncoder` and why do we need one-hot encoding?
**Answer:**  
`mlxtend`'s `apriori()` function requires a tabular boolean matrix where **rows = transactions** and **columns = unique products**, with `True` indicating the product was in that basket and `False` otherwise. `TransactionEncoder` converts our list of baskets into this `14,963 x 167` boolean DataFrame.

---

### Q9. Why did you choose `min_support = 0.001` instead of `0.05`?
**Answer:**  
In a sparse grocery catalog of 167 items with an average basket size of only **2.54 items**, even the single most popular pair (`other vegetables + whole milk`) appears in 222 out of 14,963 baskets (**1.484%** support = `0.0148`). Setting `min_support = 0.05` (5%) would discard all multi-item combinations. Testing thresholds showed `min_support = 0.001` (~15 baskets) yields **750 frequent itemsets** and **37 positive-lift rules**, including meaningful 3-item rules.

---

### Q10. What were the top findings from your project?
**Answer:**  
- **Most popular product:** `whole milk` (2,363 baskets, 15.79%).
- **Most frequent product pair:** `other vegetables + whole milk` (222 baskets, 1.484%).
- **Highest Lift rule:** `whole milk, yogurt -> sausage` (Lift = **2.18**, Confidence = 13.17%).
- **Highest Confidence positive-lift rule:** `sausage, yogurt -> whole milk` (Confidence = **25.58%**, Lift = 1.62).

---

### Q11. How can a supermarket use these results in real life?
**Answer:**  
1. **Product Placement:** Keep anchor staples like `whole milk` and `other vegetables` strategically positioned while placing high-lift complements like `sausage` and `yogurt` nearby or along connecting aisles.
2. **Cross-Selling & Recommendations:** When an online shopper puts `sausage` and `yogurt` in their cart, recommend `whole milk` (25.58% confidence).
3. **Bundling & Promotions:** Offer breakfast/dairy combos (e.g., `rolls/buns + processed cheese` or `yogurt + soft cheese`) instead of blanket discounts.
4. **Inventory Planning:** Synchronize stock replenishment for co-purchased staples so stockouts in one item do not hurt paired sales.

---

### Q12. What are Leverage and Conviction?
**Answer:**  
- **Leverage$(A \to B) = \text{Support}(A \cup B) - \text{Support}(A)\cdot\text{Support}(B)$**: Measures the difference between observed co-occurrence and expected independent co-occurrence (`0` = independent, `> 0` = positive).
- **Conviction$(A \to B) = \frac{1 - \text{Support}(B)}{1 - \text{Confidence}(A \to B)}$**: Measures how strongly $A$ implies $B$ compared to how often $A$ occurs without $B$ (`> 1` indicates rule dependency).

---

### Q13. What are the limitations of Apriori and how can this project be improved?
**Answer:**  
- **Limitations:** Ignores item quantities, price, and profit margins; generates many candidate itemsets on very large datasets; does not capture purchase order over time.
- **Future Scope:** Use **FP-Growth** for faster mining without candidate generation, add **profit-weighted association rules**, and segment customers using RFM analysis before mining segment-specific baskets.
