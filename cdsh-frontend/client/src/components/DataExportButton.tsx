import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileJson, FileText } from 'lucide-react';
import { exportToCSV, exportToJSON, getTimestamp } from '@/lib/exportUtils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface DataExportButtonProps {
  data: any[];
  filename: string;
  columns?: string[];
  disabled?: boolean;
}

/**
 * Data Export Button Component
 * Provides options to export filtered data to CSV or JSON
 * Works with filtered and sorted data
 */
export const DataExportButton: React.FC<DataExportButtonProps> = ({
  data,
  filename,
  columns,
  disabled = false,
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleExportCSV = () => {
    const timestamp = getTimestamp();
    exportToCSV(data, `${filename}_${timestamp}`, columns);
    setIsDialogOpen(false);
  };

  const handleExportJSON = () => {
    const timestamp = getTimestamp();
    exportToJSON(data, `${filename}_${timestamp}`);
    setIsDialogOpen(false);
  };

  return (
    <>
      <Button
        onClick={() => setIsDialogOpen(true)}
        disabled={disabled || data.length === 0}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        <Download className="w-4 h-4" />
        Export ({data.length})
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export Data</DialogTitle>
            <DialogDescription>
              Choose a format to export {data.length} item{data.length !== 1 ? 's' : ''}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <button
              onClick={handleExportCSV}
              className="w-full p-4 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="font-semibold text-slate-900">Export as CSV</p>
                  <p className="text-sm text-slate-600">
                    Compatible with Excel, Google Sheets, and other spreadsheet applications
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={handleExportJSON}
              className="w-full p-4 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <FileJson className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-semibold text-slate-900">Export as JSON</p>
                  <p className="text-sm text-slate-600">
                    Structured format for data analysis and integration
                  </p>
                </div>
              </div>
            </button>
          </div>

          <p className="text-xs text-slate-500 text-center">
            Exports {data.length} filtered item{data.length !== 1 ? 's' : ''} with timestamp
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DataExportButton;
