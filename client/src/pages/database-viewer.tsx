import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Database, RefreshCw, TableIcon, Users, Package, Activity } from "lucide-react";

interface TableInfo {
  table_name: string;
  row_count: number;
}

interface TableData {
  columns: string[];
  rows: any[];
}

export default function DatabaseViewer() {
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [limit, setLimit] = useState(50);

  // Fetch database tables and row counts
  const { data: tables, isLoading: tablesLoading, refetch: refetchTables } = useQuery({
    queryKey: ['/api/database/tables'],
  });

  // Fetch specific table data
  const { data: tableData, isLoading: tableDataLoading, refetch: refetchTableData } = useQuery({
    queryKey: ['/api/database/table-data', selectedTable, limit],
    enabled: !!selectedTable,
  });

  const getTableIcon = (tableName: string) => {
    if (tableName.includes('user')) return <Users className="h-4 w-4" />;
    if (tableName.includes('container')) return <Package className="h-4 w-4" />;
    if (tableName.includes('event')) return <Activity className="h-4 w-4" />;
    return <TableIcon className="h-4 w-4" />;
  };

  const formatValue = (value: any) => {
    if (value === null) return <span className="text-gray-400 italic">null</span>;
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    if (typeof value === 'object') return JSON.stringify(value, null, 2);
    if (typeof value === 'string' && value.length > 100) {
      return value.substring(0, 100) + '...';
    }
    return String(value);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Database className="h-8 w-8" />
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-page-title">Database Viewer</h1>
              <p className="text-gray-600 dark:text-gray-400">Explore your PostgreSQL database tables and data</p>
            </div>
          </div>
          <Button 
            onClick={() => {
              refetchTables();
              if (selectedTable) refetchTableData();
            }}
            variant="outline"
            data-testid="button-refresh"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="browse" data-testid="tab-browse">Browse Data</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Database Tables Overview</CardTitle>
                <CardDescription>
                  View all tables in your database with row counts and basic information
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tablesLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                    Loading tables...
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {(tables as TableInfo[])?.map((table: TableInfo) => (
                      <Card key={table.table_name} className="cursor-pointer hover:shadow-md transition-shadow"
                            onClick={() => {
                              setSelectedTable(table.table_name);
                              (document.querySelector('[data-testid="tab-browse"]') as HTMLElement)?.click();
                            }}
                            data-testid={`card-table-${table.table_name}`}>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getTableIcon(table.table_name)}
                              <CardTitle className="text-lg">{table.table_name}</CardTitle>
                            </div>
                            <Badge variant="secondary" data-testid={`badge-count-${table.table_name}`}>
                              {table.row_count.toLocaleString()} rows
                            </Badge>
                          </div>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="browse">
            <div className="grid gap-6 lg:grid-cols-4">
              {/* Table Selection Sidebar */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Select Table</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2">
                      {(tables as TableInfo[])?.map((table: TableInfo) => (
                        <Button
                          key={table.table_name}
                          variant={selectedTable === table.table_name ? "default" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => setSelectedTable(table.table_name)}
                          data-testid={`button-select-${table.table_name}`}
                        >
                          {getTableIcon(table.table_name)}
                          <span className="ml-2 truncate">{table.table_name}</span>
                          <Badge variant="outline" className="ml-auto">
                            {table.row_count}
                          </Badge>
                        </Button>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Table Data Display */}
              <Card className="lg:col-span-3">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>
                        {selectedTable ? `Table: ${selectedTable}` : 'Select a table to view data'}
                      </CardTitle>
                      {selectedTable && (
                        <CardDescription>
                          Showing up to {limit} rows
                        </CardDescription>
                      )}
                    </div>
                    {selectedTable && (
                      <div className="flex items-center gap-2">
                        <select
                          value={limit}
                          onChange={(e) => setLimit(Number(e.target.value))}
                          className="px-3 py-1 border rounded"
                          data-testid="select-limit"
                        >
                          <option value={25}>25 rows</option>
                          <option value={50}>50 rows</option>
                          <option value={100}>100 rows</option>
                          <option value={500}>500 rows</option>
                        </select>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {!selectedTable ? (
                    <div className="flex items-center justify-center p-8 text-gray-500">
                      <TableIcon className="h-12 w-12 mr-4" />
                      <span>Select a table from the sidebar to view its data</span>
                    </div>
                  ) : tableDataLoading ? (
                    <div className="flex items-center justify-center p-8">
                      <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                      Loading table data...
                    </div>
                  ) : tableData && (tableData as TableData).rows && (tableData as TableData).rows.length > 0 ? (
                    <ScrollArea className="h-[600px] w-full">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {(tableData as TableData).columns.map((column: string) => (
                              <TableHead key={column} className="min-w-[120px]">
                                {column}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(tableData as TableData).rows.map((row: any, index: number) => (
                            <TableRow key={index} data-testid={`row-${index}`}>
                              {(tableData as TableData).columns.map((column: string) => (
                                <TableCell key={column} className="max-w-[300px] truncate">
                                  {formatValue(row[column])}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  ) : (
                    <div className="flex items-center justify-center p-8 text-gray-500">
                      <span>No data found in this table</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}