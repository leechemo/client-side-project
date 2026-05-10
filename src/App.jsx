import { tableData } from "./tableData";
import DataTable from "./components/DataTable";
import "./App.css";

function App() {
  return (
    <DataTable
      columns={tableData.columns}
      data={tableData.data}
    />
  );
}

export default App;
