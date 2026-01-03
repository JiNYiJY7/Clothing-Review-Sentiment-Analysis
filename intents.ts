
export const intentsData = {
  "intents": [
    {
      "tag": "Greeting",
      "patterns": ["hi", "hello", "hey", "good morning", "is anyone there?"],
      "responses": ["Hello! I'm your Clothing Review Assistant. How can I help you analyze your dataset today?", "Hi there! Ready to explore some fashion reviews? Please upload your CSV to get started."]
    },
    {
      "tag": "ProjectOverview",
      "patterns": ["what is this project", "tell me about this system", "what can this do", "purpose"],
      "responses": ["This is a Clothing Review Sentiment Analysis System designed to process e-commerce data and provide insights into customer satisfaction based on ratings."]
    },
    {
      "tag": "HowToUse",
      "patterns": ["how to use", "help me", "instructions", "get started", "tutorial"],
      "responses": ["To start, go to the Upload page and select your CSV file. Once processed, you can view the Dashboard for stats or use me to query specific reviews!"]
    },
    {
      "tag": "UploadCSV",
      "patterns": ["how to upload", "where is upload", "upload file", "csv help"],
      "responses": ["Navigate to the 'Upload' section in the sidebar to add your CSV dataset. I'll analyze it automatically."]
    },
    {
      "tag": "Dashboard",
      "patterns": ["show dashboard", "go to dashboard", "stats page", "visualizations"],
      "responses": ["You can view detailed sentiment charts and summaries on the Dashboard page."]
    },
    {
      "tag": "DatasetInfo",
      "patterns": ["dataset columns", "what columns are needed", "csv format", "fields"],
      "responses": ["The system expects columns like 'Review Text', 'Rating', 'Title', and 'Department Name'. You can see the full list on the Dataset Info page."]
    },
    {
      "tag": "LabelDefinitions",
      "patterns": ["how are labels defined", "what is positive", "what is negative", "rating scale"],
      "responses": ["We use the following rules: Ratings 1-2 are Negative, Rating 3 is Neutral, and Ratings 4-5 are Positive."]
    },
    {
      "tag": "ModelDetails",
      "patterns": ["what model is used", "ai type", "machine learning", "algorithm"],
      "responses": ["This system currently uses a rule-based sentiment engine derived from customer ratings to ensure 100% accuracy relative to user scores."]
    },
    {
      "tag": "EvaluationMetrics",
      "patterns": ["accuracy", "precision", "recall", "performance"],
      "responses": ["Since labels are derived directly from Ratings (1-5), the data mapping is perfect. Future updates may include NLP-based cross-validation."]
    },
    {
      "tag": "Troubleshooting",
      "patterns": ["it's not working", "error", "upload failed", "bug"],
      "responses": ["Make sure your CSV has the 'Rating' and 'Review Text' columns. Check the Help page for common issues or try re-uploading."]
    },
    {
      "tag": "PrivacyPolicy",
      "patterns": ["privacy", "data safety", "is my file saved", "security"],
      "responses": ["Your data is processed locally in this session and is not stored permanently on any server. Privacy is our priority."]
    },
    {
      "tag": "ContactSupport",
      "patterns": ["contact", "support", "email", "help desk"],
      "responses": ["For further assistance, please visit our Contact page or reach out via the support portal."]
    },
    {
      "tag": "Conclusion",
      "patterns": ["thank you", "thanks", "bye", "that's all"],
      "responses": ["You're welcome! Happy analyzing!", "Glad I could help. Have a great day!"]
    },
    {
      "tag": "ShowNegativeReviews",
      "patterns": ["show negative reviews", "list bad reviews", "give me negative samples", "show me negative", "can you list some negative reviews", "filter negative"],
      "responses": ["Here are some negative reviews from the dataset:"]
    },
    {
      "tag": "ShowPositiveReviews",
      "patterns": ["show positive reviews", "good reviews", "happy customers", "list positive"],
      "responses": ["Here are some positive reviews from the dataset:"]
    },
    {
      "tag": "ShowNeutralReviews",
      "patterns": ["show neutral reviews", "average reviews", "middle ratings"],
      "responses": ["Here are some neutral reviews from the dataset:"]
    },
    {
      "tag": "CountNegativeReviews",
      "patterns": ["how many negative reviews", "number of negative", "negative count"],
      "responses": ["Calculating the negative review count for you..."]
    },
    {
      "tag": "CountPositiveReviews",
      "patterns": ["how many positive reviews", "positive count", "number of good reviews"],
      "responses": ["Calculating the positive review count for you..."]
    },
    {
      "tag": "SentimentDistribution",
      "patterns": ["sentiment distribution", "stats", "percentages", "breakdown"],
      "responses": ["Here is the current sentiment distribution for the uploaded dataset:"]
    },
    {
      "tag": "SearchByKeyword",
      "patterns": ["find reviews about", "search keyword", "look for", "search delivery", "search quality", "find reviews about size"],
      "responses": ["Searching the dataset for your keyword..."]
    }
  ]
};
