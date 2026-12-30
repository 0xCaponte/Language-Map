import { describe, test, expect } from 'vitest';
import Statistics, { TOTAL_POPULATION, UN_POPULATION } from '$lib/model/statistics';
import countryData from '../../src/lib/server/resources/countryData.json';
import { mockStatistics } from '../unit/mockData';

describe('Statistics', () => {
    describe('Constructor', () => {
        test('should initialize with separate parameters', () => {
            const { totalUNSpeakers, numberOfUNCountries, totalSpeakers, numberOfCountries } = mockStatistics.complete;
            const stats = new Statistics(totalUNSpeakers, numberOfUNCountries, totalSpeakers, numberOfCountries);
            
            expect(stats.totalUNSpeakers).toBe(totalUNSpeakers);
            expect(stats.numberOfUNCountries).toBe(numberOfUNCountries);
            expect(stats.totalSpeakers).toBe(totalSpeakers);
            expect(stats.numberOfCountries).toBe(numberOfCountries);
        });
        
        test('should initialize with object parameter', () => {
            const mockData = mockStatistics.complete;
            const stats = new Statistics(mockData);
            
            expect(stats.totalUNSpeakers).toBe(mockData.totalUNSpeakers);
            expect(stats.numberOfUNCountries).toBe(mockData.numberOfUNCountries);
            expect(stats.totalSpeakers).toBe(mockData.totalSpeakers);
            expect(stats.numberOfCountries).toBe(mockData.numberOfCountries);
        });
        
        test('should initialize with partial object parameter', () => {
            const mockData = mockStatistics.partial;
            const stats = new Statistics(mockData);
            
            expect(stats.totalUNSpeakers).toBe(mockData.totalUNSpeakers);
            expect(stats.numberOfUNCountries).toBe(mockData.numberOfUNCountries);
            expect(stats.totalSpeakers).toBe(0); // Default value
            expect(stats.numberOfCountries).toBe(0); // Default value
        });
        
        test('should initialize with default values if no parameters provided', () => {
            const stats = new Statistics(mockStatistics.empty);
            
            expect(stats.totalUNSpeakers).toBe(0);
            expect(stats.numberOfUNCountries).toBe(0);
            expect(stats.totalSpeakers).toBe(0);
            expect(stats.numberOfCountries).toBe(0);
        });
    });
    
    describe('getWorldPercentage', () => {
        test('should calculate UN percentage correctly', () => {
            const mockData = mockStatistics.worldPercentage;
            const stats = new Statistics(mockData);
            const percentage = stats.getWorldPercentage(true);
            
            // 404281350 * 100 / 8254084201 = ~4.898%
            expect(percentage).toBeCloseTo(4.898, 2);
        });
        
        test('should calculate total percentage correctly', () => {
            const mockData = mockStatistics.worldPercentage;
            const stats = new Statistics(mockData);
            const percentage = stats.getWorldPercentage(false);
            
            // 600000000 * 100 / 8278762991 = ~7.247%
            expect(percentage).toBeCloseTo(7.247, 2);
        });
        
        test('should divide by the populations in the country data', () => {
            const sum = (list: { population: number }[]) => list.reduce((n, c) => n + c.population, 0);

            expect(TOTAL_POPULATION).toBe(sum(countryData));
            expect(UN_POPULATION).toBe(sum(countryData.filter((c) => c.unMember)));
        });

        test('should handle zero speakers', () => {
            const stats = new Statistics(mockStatistics.zeros);
            const percentage = stats.getWorldPercentage(false);

            expect(percentage).toBe(0);
        });

        test('should preserve numeric output even when speakers are negative', () => {
            const stats = new Statistics({
                totalUNSpeakers: -1000,
                numberOfUNCountries: 1,
                totalSpeakers: -5000,
                numberOfCountries: 2
            });

            const negativePercentage = stats.getWorldPercentage(false);
            expect(Number.isFinite(negativePercentage)).toBe(true);
            expect(negativePercentage).toBeLessThan(0);
        });

        test('should exceed 100 percent when provided with impossibly large totals', () => {
            const stats = new Statistics({
                totalUNSpeakers: 9000000000,
                numberOfUNCountries: 200,
                totalSpeakers: 9000000000,
                numberOfCountries: 200
            });

            const percentage = stats.getWorldPercentage(false);
            expect(percentage).toBeGreaterThan(100);
        });
    });
    
    describe('getSpeakers', () => {
        test('should return UN speakers when unMember is true', () => {
            const mockData = mockStatistics.complete;
            const stats = new Statistics(mockData);
            
            expect(stats.getSpeakers(true)).toBe(mockData.totalUNSpeakers);
        });
        
        test('should return total speakers when unMember is false', () => {
            const mockData = mockStatistics.complete;
            const stats = new Statistics(mockData);
            
            expect(stats.getSpeakers(false)).toBe(mockData.totalSpeakers);
        });
    });
    
    describe('getCountries', () => {
        test('should return UN countries when unMember is true', () => {
            const mockData = mockStatistics.complete;
            const stats = new Statistics(mockData);
            
            expect(stats.getCountries(true)).toBe(mockData.numberOfUNCountries);
        });
        
        test('should return total countries when unMember is false', () => {
            const mockData = mockStatistics.complete;
            const stats = new Statistics(mockData);
            
            expect(stats.getCountries(false)).toBe(mockData.numberOfCountries);
        });
    });
    
    describe('hasNonUNCountries', () => {
        test('should return true when there are non-UN countries', () => {
            const stats = new Statistics(mockStatistics.complete);

            expect(stats.hasNonUNCountries()).toBe(true);
        });
        
        test('should return false when there are no non-UN countries', () => {
            const stats = new Statistics(mockStatistics.onlyUN);
            
            expect(stats.hasNonUNCountries()).toBe(false);
        });
        
        test('should return false when there are no countries at all', () => {
            const stats = new Statistics(mockStatistics.zeros);

            expect(stats.hasNonUNCountries()).toBe(false);
        });

        test('should return false when UN countries exceed reported total countries', () => {
            const stats = new Statistics({
                totalUNSpeakers: 100,
                numberOfUNCountries: 5,
                totalSpeakers: 90,
                numberOfCountries: 4
            });

            expect(stats.hasNonUNCountries()).toBe(false);
        });
    });
});