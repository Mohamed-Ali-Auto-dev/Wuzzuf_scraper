import { promises as fs } from 'fs';
import { createObjectCsvWriter } from 'csv-writer';
import { Logger } from './logger.js';

const OUTPUT_DIR = './output';

async function ensureOutputDir() {
  try {
    await fs.mkdir(OUTPUT_DIR, { recursive: true });
  } catch (error) {
    Logger.error(`Failed to create output directory: ${error.message}`);
    throw error;
  }
}

function sanitizeData(data) {
  return {
    title: data.title || '',
    company: data.company || '',
    location: data.location || '',
    careerLevel: data.careerLevel || '',
    experience: data.experience || '',
    employmentType: data.employmentType || '',
    workplaceType: data.workplaceType || '',
    postedDate: data.postedDate || '',
    salary: data.salary || '',
    educationLevel: data.educationLevel || '',
    categories: Array.isArray(data.categories) ? data.categories.join('; ') : '',
    skills: Array.isArray(data.skills) ? data.skills.join('; ') : '',
    description: data.description || '',
    requirements: data.requirements || '',
    jobUrl: data.jobUrl || ''
  };
}

export async function exportToJSON(jobs) {
  try {
    await ensureOutputDir();

    const jsonPath = `${OUTPUT_DIR}/jobs.json`;
    const jsonData = JSON.stringify(jobs, null, 2);
    
    await fs.writeFile(jsonPath, jsonData, 'utf-8');
    
    Logger.success(`Exported ${jobs.length} jobs to ${jsonPath}`);
    return jsonPath;
  } catch (error) {
    Logger.error(`Failed to export JSON: ${error.message}`);
    throw error;
  }
}

export async function exportToCSV(jobs) {
  try {
    await ensureOutputDir();

    const csvPath = `${OUTPUT_DIR}/jobs.csv`;
    
    const csvWriter = createObjectCsvWriter({
      path: csvPath,
      header: [
        { id: 'title', title: 'Title' },
        { id: 'company', title: 'Company' },
        { id: 'location', title: 'Location' },
        { id: 'careerLevel', title: 'Career Level' },
        { id: 'experience', title: 'Experience' },
        { id: 'employmentType', title: 'Employment Type' },
        { id: 'workplaceType', title: 'Workplace Type' },
        { id: 'postedDate', title: 'Posted Date' },
        { id: 'salary', title: 'Salary' },
        { id: 'educationLevel', title: 'Education Level' },
        { id: 'categories', title: 'Categories' },
        { id: 'skills', title: 'Skills' },
        { id: 'description', title: 'Description' },
        { id: 'requirements', title: 'Requirements' },
        { id: 'jobUrl', title: 'Job URL' }
      ]
    });

    const sanitizedJobs = jobs.map(sanitizeData);
    await csvWriter.writeRecords(sanitizedJobs);
    
    Logger.success(`Exported ${jobs.length} jobs to ${csvPath}`);
    return csvPath;
  } catch (error) {
    Logger.error(`Failed to export CSV: ${error.message}`);
    throw error;
  }
}

export async function exportAll(jobs) {
  try {
    Logger.info('Starting data export...');
    
    const jsonPath = await exportToJSON(jobs);
    const csvPath = await exportToCSV(jobs);
    
    Logger.success('All exports completed successfully');
    return { jsonPath, csvPath };
  } catch (error) {
    Logger.error(`Export process failed: ${error.message}`);
    throw error;
  }
}
