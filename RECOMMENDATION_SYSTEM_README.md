# Dynamic Real Estate Recommendation System

## Overview

This implementation transforms the static recommendation system into a dynamic, data-driven property recommendation engine using the Mumbai property dataset (`mumbai_house_cleaned_processed.csv`). The system provides personalized property recommendations based on user preferences, budget, location, and property characteristics.

## Features Implemented

### 1. Backend API Enhancement
- **Dynamic Data Loading**: Loads data from the real Mumbai dataset (51,743 properties)
- **New API Endpoints**:
  - `POST /recommend_properties` - Personalized property recommendations
  - `POST /similar_properties` - Find similar properties to a given property
  - `GET /property_details/<property_id>` - Detailed property information
  - `GET /localities` - List of available localities with statistics
  - `POST /location_recommendations` - Properties near a specific location
  - `POST /budget_recommendations` - Properties within budget range
  - `GET /property_stats` - Overall property statistics
  - `GET /health` - Health check endpoint

### 2. Recommendation Algorithms
- **Content-based Filtering**: Uses property features (bedrooms, bathrooms, area, locality)
- **Location-based Recommendations**: GPS coordinates and distance calculations
- **Budget-based Filtering**: Properties within user's budget range
- **Hybrid Approach**: Combines multiple factors with weighted scoring
- **Similarity Matching**: TF-IDF vectorization for property similarity

### 3. Frontend Integration
- **Recommendations Page** (`recommendations.html`): Complete recommendation interface
- **Enhanced Browse Page** (`browse.html`): Smart recommendation filters
- **Dashboard Widgets** (`dashboard.html`): Trending, value deals, and nearby properties
- **Interactive UI**: Property cards, modals, and responsive design

### 4. Data Processing
- **Data Processor** (`data_processor.py`): Handles dataset loading and preprocessing
- **Feature Engineering**: Creates derived features for better recommendations
- **Caching**: Implements caching for better performance
- **Similarity Matrix**: Pre-computed property similarity for fast recommendations

## File Structure

```
├── personalized_recommendations/
│   ├── app.py                    # Enhanced Flask API with new endpoints
│   ├── data_processor.py         # Mumbai dataset processor
│   ├── recommend.py              # Legacy recommendation functions
│   ├── cf_similar.py            # Content-based filtering
│   ├── utils.py                 # Utility functions
│   └── requirements.txt         # Updated dependencies
├── recommendations.html          # New recommendations page
├── recommendations.js           # Frontend recommendation functionality
├── browse.html                  # Enhanced with recommendation filters
├── browse.js                    # Enhanced with API integration
├── dashboard.html               # Enhanced with recommendation widgets
├── test_recommendations.py      # Test suite for the system
└── RECOMMENDATION_SYSTEM_README.md
```

## Installation & Setup

### 1. Install Dependencies
```bash
cd personalized_recommendations
pip install -r requirements.txt
```

### 2. Start the Backend Server
```bash
cd personalized_recommendations
python app.py
```
The server will start on `http://localhost:5000`

### 3. Test the System
```bash
python test_recommendations.py
```

### 4. Access the Frontend
Open `recommendations.html` in your browser to access the recommendation interface.

## API Usage Examples

### Get Personalized Recommendations
```javascript
const response = await fetch('http://localhost:5000/recommend_properties', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        budget_min: 5000000,
        budget_max: 15000000,
        bedrooms: 2,
        bathrooms: 2,
        workplace_lat: 19.0760,
        workplace_lon: 72.8777,
        max_commute_km: 15
    })
});
```

### Get Properties Near Location
```javascript
const response = await fetch('http://localhost:5000/location_recommendations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        latitude: 19.0760,
        longitude: 72.8777,
        radius_km: 10,
        max_results: 20
    })
});
```

### Get Property Details
```javascript
const response = await fetch('http://localhost:5000/property_details/123');
```

## Key Features

### 1. Smart Recommendations
- **Hybrid Scoring**: Combines budget, location, and property features
- **Real-time Processing**: Dynamic recommendations based on user input
- **Performance Optimized**: Cached similarity matrices for fast responses

### 2. User Interface
- **Responsive Design**: Works on desktop and mobile devices
- **Interactive Filters**: Real-time filtering and search
- **Property Modals**: Detailed property information display
- **Recommendation Scores**: Visual indication of match quality

### 3. Data Integration
- **Real Dataset**: Uses actual Mumbai property data
- **Feature Engineering**: Creates meaningful property features
- **Location Intelligence**: GPS-based distance calculations
- **Price Analysis**: Value-for-money scoring

## Performance Optimizations

1. **Caching**: Pre-computed similarity matrices and locality mappings
2. **Pagination**: Efficient handling of large result sets
3. **Lazy Loading**: Properties loaded on demand
4. **API Optimization**: Fast response times (< 2 seconds)

## Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Mobile Responsiveness

The system is fully responsive and optimized for:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## Error Handling

- **API Errors**: Comprehensive error messages and status codes
- **Data Validation**: Input validation and sanitization
- **Fallback Data**: Sample data when API is unavailable
- **User Feedback**: Loading states and error notifications

## Future Enhancements

1. **User Authentication**: Personalized recommendations based on user history
2. **Machine Learning**: Advanced ML models for better recommendations
3. **Real-time Updates**: Live property data updates
4. **Social Features**: Property sharing and reviews
5. **Mobile App**: Native mobile application

## Troubleshooting

### Common Issues

1. **Server Not Starting**: Check if port 5000 is available
2. **Data Loading Errors**: Ensure the CSV file is in the correct location
3. **CORS Issues**: The server includes CORS headers for frontend integration
4. **Performance Issues**: Check system resources and dataset size

### Debug Mode

Enable debug mode in `app.py`:
```python
app.run(debug=True, port=5000)
```

## Support

For issues or questions:
1. Check the test suite: `python test_recommendations.py`
2. Review server logs for error messages
3. Verify API endpoints with health check: `GET /health`

## License

This implementation is part of the House Predictions real estate platform.
