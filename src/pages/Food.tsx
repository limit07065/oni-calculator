import { useState, useEffect } from 'react';

interface PlantData {
  name: string;
  domesticGrowth: number;
  wildGrowth: number;
  caloriesPerHarvest: number;
  domesticCaloriesPerCycle: number;
  wildCaloriesPerCycle: number;
  produces: string; // What the plant produces
}

interface CritterData {
  name: string;
  meatType: 'Meat' | 'Fish Fillet';
  meatPerKill: number; // How many pieces of meat/fish per critter
}

interface Recipe {
  name: string;
  ingredients: { plant: string; amount: number }[];
  output: number; // kcal
  quality: number; // Food quality rating
  cookingStation: string;
}

const plantDatabase: PlantData[] = [
  { name: 'Mealwood', domesticGrowth: 3, wildGrowth: 12, caloriesPerHarvest: 600, domesticCaloriesPerCycle: 200, wildCaloriesPerCycle: 50, produces: 'Meal Lice' },
  { name: 'Bristle Blossom', domesticGrowth: 6, wildGrowth: 24, caloriesPerHarvest: 1600, domesticCaloriesPerCycle: 266.67, wildCaloriesPerCycle: 66.67, produces: 'Bristle Berry' },
  { name: 'Dusk Cap', domesticGrowth: 7.5, wildGrowth: 30, caloriesPerHarvest: 2400, domesticCaloriesPerCycle: 320, wildCaloriesPerCycle: 80, produces: 'Mushroom' },
  { name: 'Sleet Wheat', domesticGrowth: 18, wildGrowth: 72, caloriesPerHarvest: 7200, domesticCaloriesPerCycle: 400, wildCaloriesPerCycle: 100, produces: 'Sleet Wheat Grain' },
  { name: 'Nosh Sprout', domesticGrowth: 21, wildGrowth: 84, caloriesPerHarvest: 7200, domesticCaloriesPerCycle: 342.86, wildCaloriesPerCycle: 85.71, produces: 'Nosh Bean' },
  { name: 'Waterweed', domesticGrowth: 12, wildGrowth: 48, caloriesPerHarvest: 4800, domesticCaloriesPerCycle: 400, wildCaloriesPerCycle: 100, produces: 'Lettuce' },
];

const critterDatabase: CritterData[] = [
  { name: 'Hatch', meatType: 'Meat', meatPerKill: 2 },
  { name: 'Drecko', meatType: 'Meat', meatPerKill: 2 },
  { name: 'Shove Vole', meatType: 'Meat', meatPerKill: 10 },
  { name: 'Pip', meatType: 'Meat', meatPerKill: 1 },  // Pip only drops 1 meat
  { name: 'Pokeshell', meatType: 'Meat', meatPerKill: 0 },  // Pokeshell drops 0 meat (Raw Shellfish instead)
  { name: 'Pacu', meatType: 'Fish Fillet', meatPerKill: 1 },
];

const meatCalories = {
  'Meat': { raw: 1600, cooked: 2000, cookedName: 'BBQ' },
  'Fish Fillet': { raw: 1000, cooked: 1600, cookedName: 'Cooked Fish' },
};

const recipes: Recipe[] = [
  // Microbe Musher
  { name: 'Liceloaf', ingredients: [{ plant: 'Mealwood', amount: 1200 }], output: 1700, quality: 0, cookingStation: 'Microbe Musher' },
  { name: 'Tofu', ingredients: [{ plant: 'Nosh Sprout', amount: 1600 }], output: 3600, quality: 2, cookingStation: 'Microbe Musher' },
  
  // Electric Grill
  { name: 'Pickled Meal', ingredients: [{ plant: 'Mealwood', amount: 1800 }], output: 1800, quality: -1, cookingStation: 'Electric Grill' },
  { name: 'Gristle Berry', ingredients: [{ plant: 'Bristle Blossom', amount: 1600 }], output: 2000, quality: 1, cookingStation: 'Electric Grill' },
  { name: 'Fried Mushroom', ingredients: [{ plant: 'Dusk Cap', amount: 2400 }], output: 2800, quality: 1, cookingStation: 'Electric Grill' },
  { name: 'Frost Bun', ingredients: [{ plant: 'Sleet Wheat', amount: 1000 }], output: 1200, quality: 2, cookingStation: 'Electric Grill' },
  
  // Gas Range - Multi-ingredient
  { name: 'Berry Sludge', ingredients: [{ plant: 'Bristle Blossom', amount: 1600 }, { plant: 'Sleet Wheat', amount: 1600 }], output: 4000, quality: 3, cookingStation: 'Gas Range' },
  { name: 'Mushroom Wrap', ingredients: [{ plant: 'Dusk Cap', amount: 2400 }, { plant: 'Waterweed', amount: 800 }], output: 4800, quality: 4, cookingStation: 'Gas Range' },
];

const STORAGE_KEY = 'oni-food-calculator-plants';
const CRITTER_STORAGE_KEY = 'oni-food-calculator-critters';

// Load from localStorage or return default
const loadPlantCounts = (): Record<string, { domestic: number; wild: number }> => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Failed to load plant counts from localStorage:', error);
  }
  
  // Return default values
  return plantDatabase.reduce((acc, plant) => ({
    ...acc,
    [plant.name]: { domestic: 0, wild: 0 }
  }), {});
};

const loadCritterCounts = (): Record<string, { slaughtered: number; cooked: boolean }> => {
  try {
    const saved = localStorage.getItem(CRITTER_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Failed to load critter counts from localStorage:', error);
  }
  
  return critterDatabase.reduce((acc, critter) => ({
    ...acc,
    [critter.name]: { slaughtered: 0, cooked: false }
  }), {});
};

export default function Food() {
  const [plantCounts, setPlantCounts] = useState<Record<string, { domestic: number; wild: number }>>(loadPlantCounts);
  const [critterCounts, setCritterCounts] = useState<Record<string, { slaughtered: number; cooked: boolean }>>(loadCritterCounts);
  const [selectedRecipes, setSelectedRecipes] = useState<Record<string, boolean>>({});

  // Save to localStorage whenever plantCounts changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plantCounts));
    } catch (error) {
      console.error('Failed to save plant counts to localStorage:', error);
    }
  }, [plantCounts]);

  useEffect(() => {
    try {
      localStorage.setItem(CRITTER_STORAGE_KEY, JSON.stringify(critterCounts));
    } catch (error) {
      console.error('Failed to save critter counts to localStorage:', error);
    }
  }, [critterCounts]);

  const handleCountChange = (plantName: string, type: 'domestic' | 'wild', value: string) => {
    const numValue = parseInt(value) || 0;
    setPlantCounts(prev => ({
      ...prev,
      [plantName]: { ...prev[plantName], [type]: numValue }
    }));
  };

  const handleCritterCountChange = (critterName: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setCritterCounts(prev => ({
      ...prev,
      [critterName]: { ...prev[critterName], slaughtered: numValue }
    }));
  };

  const handleCritterCookedToggle = (critterName: string) => {
    setCritterCounts(prev => ({
      ...prev,
      [critterName]: { ...prev[critterName], cooked: !prev[critterName].cooked }
    }));
  };

  const handleReset = () => {
    const defaultCounts = plantDatabase.reduce((acc, plant) => ({
      ...acc,
      [plant.name]: { domestic: 0, wild: 0 }
    }), {});
    setPlantCounts(defaultCounts);
    
    const defaultCritterCounts = critterDatabase.reduce((acc, critter) => ({
      ...acc,
      [critter.name]: { slaughtered: 0, cooked: false }
    }), {});
    setCritterCounts(defaultCritterCounts);
  };

  const calculateRawCalories = () => {
    return plantDatabase.reduce((total, plant) => {
      const domestic = (plantCounts[plant.name]?.domestic || 0) * plant.domesticCaloriesPerCycle;
      const wild = (plantCounts[plant.name]?.wild || 0) * plant.wildCaloriesPerCycle;
      return total + domestic + wild;
    }, 0);
  };

  const calculateMeatCalories = () => {
    let rawMeat = 0;
    let cookedMeat = 0;
    
    critterDatabase.forEach(critter => {
      const slaughtered = critterCounts[critter.name]?.slaughtered || 0;
      const isCooked = critterCounts[critter.name]?.cooked || false;
      const meatProduced = slaughtered * critter.meatPerKill;
      const meatInfo = meatCalories[critter.meatType];
      
      if (isCooked) {
        cookedMeat += meatProduced * meatInfo.cooked;
      } else {
        rawMeat += meatProduced * meatInfo.raw;
      }
    });
    
    return { raw: rawMeat, cooked: cookedMeat };
  };

  const calculateRecipeProduction = (recipe: Recipe) => {
    // Find the longest growth cycle among ingredients
    let longestCycle = 0;
    let canMake = true;
    let limitingFactor = Infinity;

    recipe.ingredients.forEach(ingredient => {
      const plant = plantDatabase.find(p => p.name === ingredient.plant);
      if (!plant) return;

      const domestic = plantCounts[plant.name]?.domestic || 0;
      const wild = plantCounts[plant.name]?.wild || 0;
      
      // Calculate total production per cycle from this plant
      const totalProduction = (domestic * plant.domesticCaloriesPerCycle) + (wild * plant.wildCaloriesPerCycle);
      
      if (totalProduction === 0) {
        canMake = false;
        return;
      }

      // How many recipes can we make from this ingredient per cycle?
      const recipesFromThisIngredient = totalProduction / ingredient.amount;
      limitingFactor = Math.min(limitingFactor, recipesFromThisIngredient);

      // Track longest cycle
      const maxCycle = Math.max(
        domestic > 0 ? plant.domesticGrowth : 0,
        wild > 0 ? plant.wildGrowth : 0
      );
      longestCycle = Math.max(longestCycle, maxCycle);
    });

    if (!canMake || limitingFactor === Infinity) {
      return { canMake: false, perCycle: 0, calories: 0, longestCycle: 0, ingredientsUsed: {} };
    }

    // Calculate how many calories of each ingredient are consumed
    const ingredientsUsed: Record<string, number> = {};
    recipe.ingredients.forEach(ingredient => {
      ingredientsUsed[ingredient.plant] = ingredient.amount * limitingFactor;
    });

    return {
      canMake: true,
      perCycle: limitingFactor,
      calories: limitingFactor * recipe.output,
      longestCycle,
      ingredientsUsed
    };
  };

  const calculateNetCalories = () => {
    const rawPlantCalories = calculateRawCalories();
    const meatCalories = calculateMeatCalories();
    
    // Calculate calories consumed by selected plant recipes
    let plantCaloriesConsumed = 0;
    let plantCaloriesProduced = 0;
    
    recipes.forEach(recipe => {
      if (!selectedRecipes[recipe.name]) return;
      
      const production = calculateRecipeProduction(recipe);
      if (production.canMake) {
        plantCaloriesProduced += production.calories;
        Object.values(production.ingredientsUsed).forEach(amount => {
          plantCaloriesConsumed += amount;
        });
      }
    });
    
    return {
      rawPlant: rawPlantCalories,
      meatRaw: meatCalories.raw,
      meatCooked: meatCalories.cooked,
      plantConsumed: plantCaloriesConsumed,
      plantCooked: plantCaloriesProduced,
      net: rawPlantCalories + meatCalories.raw - plantCaloriesConsumed + plantCaloriesProduced + meatCalories.cooked
    };
  };

  const toggleRecipe = (recipeName: string) => {
    setSelectedRecipes(prev => ({
      ...prev,
      [recipeName]: !prev[recipeName]
    }));
  };

  const calories = calculateNetCalories();
  const duplicantsSupported = Math.floor(calories.net / 1000);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              ONI Food Calculator
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Calculate calorie production from Oxygen Not Included plants. Each Duplicant needs 1000 kcal per cycle.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Reset All
          </button>
        </div>

        {/* Critter Slaughter Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            🦎 Critters Slaughtered (per cycle)
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Enter how many critters you slaughter per cycle. Each critter produces meat/fish.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {critterDatabase.map(critter => {
              const slaughtered = critterCounts[critter.name]?.slaughtered || 0;
              const isCooked = critterCounts[critter.name]?.cooked || false;
              const meatProduced = slaughtered * critter.meatPerKill;
              const meatInfo = meatCalories[critter.meatType];
              const totalCalories = meatProduced * (isCooked ? meatInfo.cooked : meatInfo.raw);

              return (
                <div
                  key={critter.name}
                  className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-lg p-4 border-2 border-red-200 dark:border-red-800"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{critter.name}</h3>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                    Produces: {critter.meatPerKill}× {critter.meatType}
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Slaughtered per cycle
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={slaughtered || ''}
                        onChange={(e) => handleCritterCountChange(critter.name, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500"
                        placeholder="0"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isCooked}
                        onChange={() => handleCritterCookedToggle(critter.name)}
                        className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                        disabled={slaughtered === 0}
                      />
                      <label className="text-sm text-gray-700 dark:text-gray-300">
                        Cook to {meatInfo.cookedName}
                      </label>
                    </div>

                    {slaughtered > 0 && (
                      <div className="pt-3 border-t border-red-300 dark:border-red-700">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600 dark:text-gray-400">Meat produced:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {meatProduced.toFixed(1)} {critter.meatType}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Total calories:</span>
                          <span className="font-bold text-red-700 dark:text-red-400">
                            {totalCalories.toFixed(0)} kcal/cycle
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cooking Section */}
        {Object.values(plantCounts).some(count => count.domestic > 0 || count.wild > 0) && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              🍳 Available Plant Recipes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recipes.map(recipe => {
                const production = calculateRecipeProduction(recipe);
                
                if (!production.canMake) return null;

                const qualityLabels = ['Grisly', 'Terrible', 'Poor', 'Standard', 'Good', 'Great', 'Superb'];
                const qualityLabel = qualityLabels[recipe.quality + 1] || 'Standard';
                const qualityColors = {
                  'Grisly': 'text-red-600 dark:text-red-400',
                  'Terrible': 'text-orange-600 dark:text-orange-400',
                  'Poor': 'text-yellow-600 dark:text-yellow-400',
                  'Standard': 'text-gray-600 dark:text-gray-400',
                  'Good': 'text-green-600 dark:text-green-400',
                  'Great': 'text-blue-600 dark:text-blue-400',
                  'Superb': 'text-purple-600 dark:text-purple-400',
                };

                const isSelected = selectedRecipes[recipe.name];

                return (
                  <div
                    key={recipe.name}
                    className={`bg-gradient-to-br rounded-lg p-4 border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'from-amber-100 to-orange-100 dark:from-amber-800/40 dark:to-orange-800/40 border-amber-400 dark:border-amber-600 shadow-lg'
                        : 'from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-amber-200 dark:border-amber-800 hover:border-amber-300 dark:hover:border-amber-700'
                    }`}
                    onClick={() => toggleRecipe(recipe.name)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRecipe(recipe.name)}
                          className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <h3 className="font-semibold text-gray-900 dark:text-white">{recipe.name}</h3>
                      </div>
                      <span className={`text-xs font-medium ${qualityColors[qualityLabel as keyof typeof qualityColors]}`}>
                        {qualityLabel}
                      </span>
                    </div>
                    
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                      {recipe.cookingStation}
                    </div>

                    <div className="space-y-1 text-sm mb-3">
                      {recipe.ingredients.map((ing, idx) => {
                        const plant = plantDatabase.find(p => p.name === ing.plant);
                        return (
                          <div key={idx} className="text-gray-700 dark:text-gray-300">
                            • {plant?.produces} ({(ing.amount / 1000).toFixed(1)}k kcal)
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-amber-300 dark:border-amber-700 space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Per cycle:</span>
                        <span className="font-bold text-amber-700 dark:text-amber-400">
                          {production.perCycle.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Calories/cycle:</span>
                        <span className="font-bold text-amber-700 dark:text-amber-400">
                          {production.calories.toFixed(0)} kcal
                        </span>
                      </div>
                      {production.longestCycle > 0 && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Based on {production.longestCycle} cycle growth
                        </div>
                      )}
                    </div>
                  </div>
                );
              }).filter(Boolean)}
            </div>
            {!recipes.some(r => calculateRecipeProduction(r).canMake) && (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                Add plants above to see available cooking recipes
              </div>
            )}
          </div>
        )}

        {/* Summary Card */}
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg p-6 mb-8 text-white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <div className="text-purple-100 text-sm mb-1">Plant Production (Raw)</div>
              <div className="text-2xl font-bold">{calories.rawPlant.toFixed(0)} kcal/cycle</div>
            </div>
            <div>
              <div className="text-purple-100 text-sm mb-1">Meat/BBQ</div>
              <div className="text-xl font-bold">
                {calories.meatRaw > 0 && (
                  <div className="text-orange-200">{calories.meatRaw.toFixed(0)} kcal raw</div>
                )}
                {calories.meatCooked > 0 && (
                  <div className="text-green-300">{calories.meatCooked.toFixed(0)} kcal BBQ</div>
                )}
                {calories.meatRaw === 0 && calories.meatCooked === 0 && (
                  <span className="text-purple-200 text-base">None</span>
                )}
              </div>
            </div>
            <div>
              <div className="text-purple-100 text-sm mb-1">Plant Recipes</div>
              <div className="text-xl font-bold">
                {calories.plantConsumed > 0 && (
                  <span className="text-red-300">-{calories.plantConsumed.toFixed(0)}</span>
                )}
                {calories.plantConsumed > 0 && calories.plantCooked > 0 && <span className="mx-1">→</span>}
                {calories.plantCooked > 0 && (
                  <span className="text-green-300">+{calories.plantCooked.toFixed(0)}</span>
                )}
                {calories.plantConsumed === 0 && calories.plantCooked === 0 && (
                  <span className="text-purple-200 text-base">None</span>
                )}
              </div>
            </div>
            <div>
              <div className="text-purple-100 text-sm mb-1">Net Production</div>
              <div className="text-3xl font-bold">{calories.net.toFixed(0)} kcal/cycle</div>
              <div className="text-purple-200 text-xs mt-1">
                = {duplicantsSupported} Duplicants
              </div>
            </div>
          </div>
        </div>

        {/* Plant Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plantDatabase.map(plant => {
            const domestic = plantCounts[plant.name]?.domestic || 0;
            const wild = plantCounts[plant.name]?.wild || 0;
            const totalPlantCalories = (domestic * plant.domesticCaloriesPerCycle) + (wild * plant.wildCaloriesPerCycle);

            return (
              <div
                key={plant.name}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {plant.name}
                </h3>

                <div className="space-y-4 mb-4">
                  {/* Domestic Plants */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Domesticated Plants
                      <span className="text-xs text-gray-500 ml-2">
                        ({plant.domesticCaloriesPerCycle.toFixed(1)} kcal/cycle each)
                      </span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={domestic}
                      onChange={(e) => handleCountChange(plant.name, 'domestic', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                      placeholder="0"
                    />
                  </div>

                  {/* Wild Plants */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Wild Growth Plants
                      <span className="text-xs text-gray-500 ml-2">
                        ({plant.wildCaloriesPerCycle.toFixed(1)} kcal/cycle each)
                      </span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={wild}
                      onChange={(e) => handleCountChange(plant.name, 'wild', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                      placeholder="0"
                    />
                  </div>
                </div>

                {/* Plant Stats */}
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Total from this plant:</span>
                    <span className="text-lg font-bold text-purple-600 dark:text-purple-400">
                      {totalPlantCalories.toFixed(0)} kcal
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <div>Growth: {plant.domesticGrowth} cycles (domestic) / {plant.wildGrowth} cycles (wild)</div>
                    <div>Harvest: {plant.caloriesPerHarvest} kcal</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-2">
            About Wild vs Domesticated Plants
          </h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-blue-800 dark:text-blue-300">
            <li>Domesticated plants grow 4x faster than wild plants</li>
            <li>Domesticated plants require fertilization and irrigation</li>
            <li>Wild plants need no maintenance but produce 1/4 the calories per cycle</li>
            <li>Each Duplicant requires 1000 kcal per cycle on normal difficulty</li>
            <li>Plan for extra capacity to handle delays in harvesting</li>
          </ul>
        </div>
      </div>
    </div>
  );
}