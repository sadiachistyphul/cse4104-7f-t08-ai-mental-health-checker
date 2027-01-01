# Prompt test (gemini-3.5-flash-lite)

## A: simple prompt

Based on the 7-day data provided (though it only contains 2 entries), here is an analysis of this person's current mental state and some practical advice.

### **Mental Health Analysis**

*   **High Reactivity to External Stressors:** The data shows a sharp contrast depending on life events. On Dec 29 (during a calmer period), mood was high (4) and stress was low (2). However, by Dec 30 (exam week), mood plummeted to 2 and stress spiked to 4. This indicates that this person's emotional well-being is heavily tied to academic or performance pressures.
*   **Vulnerability to Sleep Deprivation:** During the exam period, sleep dropped to 5 hours. Lack of sleep directly correlates with the lower mood and higher stress score. This suggests a classic burnout/stress cycle: **Stress $\rightarrow$ Poor Sleep $\rightarrow$ Lower Mood/Reduced Coping Skills $\rightarrow$ More Stress.**
*   **Positive Coping Mechanism Present:** The entry from Dec 29 shows that simple activities—like taking a walk—are effective at boosting this person's mood. They have intuitive coping skills, but abandon them when under high pressure (like exams).

---

### **Actionable Advice**

1.  **Protect Sleep as a Priority, Not a Luxury:** 
    *   During high-stress weeks like exams, staying up late to study often has diminishing returns because cognitive function drops with only 5 hours of sleep. 
    *   *Tip:* Set a hard cutoff time for studying (e.g., midnight) to ensure at least 6.5 to 7 hours of rest. Sleep is essential for memory consolidation during exams.

2.  **Scale Down Self-Care, Don't Eliminate It:**
    *   When exams hit, people usually drop things like walks or exercise. Instead of a long walk, this person should try a "micro-break"—a 10-to-15-minute walk outside between study sessions to reset the nervous system, mirroring what worked on Dec 29.

3.  **Manage Exam Anxiety:**
    *   Since academic pressure heavily impacts their mood, they should use time-boxing and the Pomodoro technique (e.g., 25 minutes of studying, 5 minutes of breathing/stretching) to prevent stress from accumulating to a level 4.

4.  **Consistency in Tracking:**
    *   Encourage logging every day, even when busy. Daily tracking helps build self-awareness so they can catch stress *before* it spirals down to a mood of 2.

## B: our system prompt

{
  "summary": "It looks like you've been navigating a mix of high stress and lower mood alongside some lighter moments this week. Balancing exam preparation with rest can be tough, especially when your sleep gets interrupted.",
  "patterns": [
    "you reported feeling more stressed and getting less sleep during exam days",
    "it may be worth noticing that outdoor movement seemed to coincide with a brighter mood",
    "you experienced noticeable shifts in your daily well-being throughout the week"
  ],
  "suggestion_tags": [
    "sleep-routine",
    "breaks",
    "movement"
  ]
}
