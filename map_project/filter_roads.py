import json

# Load your GeoJSON file
with open('export.geojson', 'r', encoding='utf-8') as f:
    data = json.load(f)

print(f"Original file has {len(data['features'])} features")

# Filter features to keep only roads
road_features = []
for feature in data['features']:
    properties = feature.get('properties', {})
    geometry_type = feature.get('geometry', {}).get('type')
    
    # Skip pedestrian areas (polygons with area=yes)
    if (properties.get('area') == 'yes' and 
        properties.get('highway') == 'pedestrian'):
        continue
        
    # Skip buildings
    if properties.get('building') == 'roof':
        continue
        
    # Skip footways and steps
    if properties.get('highway') in ['footway', 'steps']:
        continue
        
    # Keep all other features that have highway property
    if 'highway' in properties:
        road_features.append(feature)

# Update the data with only roads
data['features'] = road_features

# Save the filtered data
with open('roads_only.geojson', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print(f"Filtered file has {len(road_features)} road features")
print("Saved as 'roads_only.geojson'")
print("Done! Your routing will now follow roads instead of buildings.")