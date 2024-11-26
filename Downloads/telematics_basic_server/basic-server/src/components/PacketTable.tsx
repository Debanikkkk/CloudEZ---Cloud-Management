// import React, { useEffect, useRef, useState } from 'react';
// import { io, Socket } from 'socket.io-client';

// // Define the structure of the message
// interface SocketMessage {
//   imei: string;
//   packet: string;
//   deviceType: string; // Adding deviceType to the message
// }

// // Socket.IO client instance
// const socket: Socket = io('http://localhost:3000'); // Replace with your server URL

// const SocketTable: React.FC = () => {
//   const [data, setData] = useState<SocketMessage[]>([]); // All received messages
//   const [uniqueImeis, setUniqueImeis] = useState<string[]>([]); // Unique IMEIs
//   const [uniqueDeviceTypes, setUniqueDeviceTypes] = useState<string[]>([]); // Unique device types
//   const [selectedImei, setSelectedImei] = useState<string>(''); // Selected IMEI for filtering
//   const [selectedDeviceType, setSelectedDeviceType] = useState<string>(''); // Selected device type for filtering
//   const [autoScroll, setAutoScroll] = useState<boolean>(true); // Auto-scroll state
//   const tableRef = useRef<HTMLDivElement>(null); // Reference to the table container

//   useEffect(() => {
//     // Listen for "sockMessage" events
//     const handleSockMessage = (message: SocketMessage) => {
//       // if (message.imei && message.packet && message.deviceType) {
//         setData((prevData) => {
//           const newData = [...prevData, message];

//           // Update unique IMEIs and device types
          
//           const imeis = newData.map((msg) => msg.imei);
//           const deviceTypes = newData.map((msg) => msg.deviceType);
//           if(!deviceTypes){
           
//           }
//           setUniqueImeis(imeis.filter((imei, index, self) => self.indexOf(imei) === index)); // Remove duplicates
//           setUniqueDeviceTypes(deviceTypes.filter((deviceType, index, self) => self.indexOf(deviceType) === index)); // Remove duplicates

//           return newData;
//         });
      
//     };

//     socket.on('sockMessage', handleSockMessage);

//     // Clean up the socket connection on component unmount
//     return () => {
//       socket.off('sockMessage', handleSockMessage);
//     };
//   }, []);

//   useEffect(() => {
//     // Auto-scroll to the bottom when a new row is added
//     if (autoScroll && tableRef.current) {
//       tableRef.current.scrollTop = tableRef.current.scrollHeight;
//     }
//   }, [data, autoScroll]);

//   // Filtered data based on selected IMEI and device type
//   const filteredData = data.filter((row) => {
//     const matchesImei = selectedImei ? row.imei === selectedImei : true;
//     const matchesDeviceType = selectedDeviceType ? row.deviceType === selectedDeviceType : true;
//     return matchesImei && matchesDeviceType;
//   });

//   return (
//     <div className="table-class">
//       {/* Dropdown to select IMEI */}
//       <div style={{ marginBottom: '10px' }}>
//         <label>
//           Filter by IMEI or HOST:
//           <select
//             value={selectedImei}
//             onChange={(e) => setSelectedImei(e.target.value)}
//             style={{ marginLeft: '10px', padding: '5px' }}
//           >
//             <option value="">All IMEIs</option>
//             {uniqueImeis.map((imei) => (
//               <option key={imei} value={imei}>
//                 {imei}
//               </option>
//             ))}
//           </select>
//         </label>
//       </div>

//       {/* Dropdown to select device type */}
//       <div style={{ marginBottom: '10px' }}>
//   <label>
//     Filter by Device Type:
//     <select
//       value={selectedDeviceType}
//       onChange={(e) => setSelectedDeviceType(e.target.value)}
//       style={{ marginLeft: '10px', padding: '5px' }}
//     >
//       <option value="">All Device Types</option>
//       {uniqueDeviceTypes
//         .filter((deviceType) => deviceType !== null) // Filter out null deviceTypes
//         .map((deviceType) => (
//           <option key={deviceType} value={deviceType}>
//             {deviceType}
//           </option>
//         ))}
//     </select>
//   </label>
// </div>


//       {/* Auto-scroll toggle */}
//       <div style={{ marginBottom: '10px' }}>
//         <label>
//           <input
//             type="checkbox"
//             checked={autoScroll}
//             onChange={() => setAutoScroll(!autoScroll)}
//           />
//           Enable Auto-Scroll
//         </label>
//       </div>

//       {/* Table container with scrolling */}
//       <div
//         ref={tableRef}
//         style={{
//           maxHeight: '300px',
//           overflowY: 'auto',
//           border: '1px solid #ccc',
//           borderRadius: '5px',
//         }}
//       >
//         <table
//           style={{
//             width: '100%',
//             borderCollapse: 'collapse',
//             border: '1px solid #ddd',
//           }}
//         >
//           <thead>
//             <tr>
//               <th>IMEI</th>
//               <th>Packet</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredData.map((row, index) => (
//               <tr key={index}>
//                 <td>{row.imei}</td>
//                 <td>{row.packet}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default SocketTable;
import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

// Define the structure of the message
interface SocketMessage {
  imei: string;
  packet: string;
  deviceType: string;
}

// Socket.IO client instance
const socket: Socket = io("http://localhost:3000"); // Replace with your server URL

const SocketTable: React.FC = () => {
  const [data, setData] = useState<SocketMessage[]>([]);
  const [uniqueImeis, setUniqueImeis] = useState<string[]>([]);
  const [uniqueDeviceTypes, setUniqueDeviceTypes] = useState<string[]>([]);
  const [selectedImei, setSelectedImei] = useState<string>("");
  const [selectedDeviceType, setSelectedDeviceType] = useState<string>("");
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const tableRef = useRef<HTMLDivElement>(null);

  // Device type to IMEI mapping
  const [deviceTypeToImeis, setDeviceTypeToImeis] = useState<{
    [key: string]: Set<string>;
  }>({});

  useEffect(() => {
    const handleSockMessage = (message: SocketMessage) => {
      setData((prevData) => {
        const newData = [...prevData, message];

        // Update unique IMEIs and device types
        const imeis = newData.map((msg) => msg.imei);
        const deviceTypes = newData.map((msg) => msg.deviceType);

        setUniqueImeis(imeis.filter((imei, index, self) => self.indexOf(imei) === index));
        setUniqueDeviceTypes(deviceTypes.filter((deviceType, index, self) => self.indexOf(deviceType) === index));

        // Update Device Type to IMEI mapping
        const newDeviceTypeToImeis: { [key: string]: Set<string> } = {};
        newData.forEach((msg) => {
          if (!newDeviceTypeToImeis[msg.deviceType]) {
            newDeviceTypeToImeis[msg.deviceType] = new Set();
          }
          newDeviceTypeToImeis[msg.deviceType].add(msg.imei);
        });

        setDeviceTypeToImeis(newDeviceTypeToImeis);

        return newData;
      });
    };

    socket.on("sockMessage", handleSockMessage);

    return () => {
      socket.off("sockMessage", handleSockMessage);
    };
  }, []);

  useEffect(() => {
    if (autoScroll && tableRef.current) {
      tableRef.current.scrollTop = tableRef.current.scrollHeight;
    }
  }, [data, autoScroll]);

  // Filtered data based on selected IMEI and device type
  const filteredData = data.filter((row) => {
    const matchesImei = selectedImei ? row.imei === selectedImei : true;
    const matchesDeviceType = selectedDeviceType
      ? deviceTypeToImeis[selectedDeviceType]?.has(row.imei)
      : true;
    return matchesImei && matchesDeviceType;
  });

  return (
    <div className="table-class">
      {/* Dropdown to select IMEI */}


     <div style={{ marginBottom: "10px" }}>
  <label>
    Filter by IMEI or HOST:
    <select
      value={selectedImei}
      onChange={(e) => setSelectedImei(e.target.value)}
      style={{ marginLeft: "10px", padding: "5px" }}
    >
      <option value="">All IMEIs</option>
      {uniqueImeis
        .filter((imei) => imei.length === 15 && /^\d+$/.test(imei)) // Check for 15 digits and numeric values
        .map((imei) => (
          <option key={imei} value={imei}>
            {imei}
          </option>
        ))}
    </select>
  </label>
</div>


      {/* Dropdown to select device type */}
      <div style={{ marginBottom: "10px" }}>
        <label>
          Filter by Device Type:
          <select
            value={selectedDeviceType}
            onChange={(e) => setSelectedDeviceType(e.target.value)}
            style={{ marginLeft: "10px", padding: "5px" }}
          >
            <option value="">All Device Types</option>
            {uniqueDeviceTypes.map((deviceType) => (
              <option key={deviceType} value={deviceType}>
                {deviceType}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Auto-scroll toggle */}
      <div style={{ marginBottom: "10px" }}>
        <label>
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={() => setAutoScroll(!autoScroll)}
          />
          Enable Auto-Scroll
        </label>
      </div>

      {/* Table container with scrolling */}
      <div
        ref={tableRef}
        style={{
          maxHeight: "300px",
          overflowY: "auto",
          border: "1px solid #ccc",
          borderRadius: "5px",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            border: "1px solid #ddd",
          }}
        >
          <thead>
            <tr>
              <th>IMEI</th>
              <th>Packet</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((row, index) => (
                <tr key={index}>
                  <td>{row.imei}</td>
                  <td>{row.packet}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} style={{ textAlign: "center" }}>
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SocketTable;
