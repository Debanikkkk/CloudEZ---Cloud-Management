import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { envs } from '../utils/envVars';
// import * as dotenv from 'dotenv';
// dotenv.config();

// Define the structure of the message
interface SocketMessage {
  imei: string;
  packet: string;
  deviceType: string;
  timestamp: string; // Add timestamp
  color: string; // Add color for background
}

// Socket.IO client instance
// console.log(`this is the host , ${process.env.HOST}, and this is the port ${process.env.PORT}`)
// const socket: Socket = io(`http://${envs.HOST}:${envs.PORT}`); // Replace with your server URL
const socket: Socket=io('http://localhost:3000')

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
      <div style={{ display: "flex", gap: "20px", marginBottom: "10px" }}>
      <div style={{ marginBottom: "10px" }}>
        <label>
          Filter by IMEI :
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
          maxHeight: "600px",
          overflowY: "auto",
          border: "1px solid #ccc",
          borderRadius: "5px",
        }}
      >
        <table
          className="main-table"
        >
          <thead>
            <tr>
              <th style={{width: '200px', position: 'sticky', zIndex: '2', top: '0'}}>IMEI</th>
              <th style={{width: '1000px', position: 'sticky', zIndex: '2', top: '0'}}>Packet</th>
              <th style={{width: '180px', position: 'sticky', zIndex: '2', top: '0'}}>Timestamp</th> {/* Add timestamp column */}
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((row, index) => (
                <tr
                  key={index}
                  style={{
                    backgroundColor: row.color || "transparent", // Apply color from message
                  }}
                >
                  <td>{row.imei}</td>
                  <td>{row.packet}</td>
                  <td>{row.timestamp}</td> {/* Display timestamp */}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} style={{ textAlign: "center" }}>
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
