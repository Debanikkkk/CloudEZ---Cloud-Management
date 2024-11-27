import React from 'react';
// import logo from './logo.svg';
import './App.css';
import SocketTable from './components/PacketTable';

function App() {
  return (
   <div>
    <br/>
       {/* <h1>Socket.IO Message Table</h1> */}
<SocketTable/>
   </div>
  );
}

export default App;
