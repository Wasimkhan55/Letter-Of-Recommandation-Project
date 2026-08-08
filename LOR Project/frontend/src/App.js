import React, { useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI, STATUS_LABELS } from "./contractConfig";

function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [status, setStatus] = useState("");

  // Add student form
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [email, setEmail] = useState("");

  // Request / approve / view forms
  const [requestId, setRequestId] = useState("");
  const [approveId, setApproveId] = useState("");
  const [viewId, setViewId] = useState("");
  const [studentInfo, setStudentInfo] = useState(null);

  const connectWallet = async () => {
    if (!window.ethereum) {
      setStatus("MetaMask is not installed.");
      return;
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      const lorContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      setAccount(address);
      setContract(lorContract);
      setStatus(`Connected: ${address}`);
    } catch (err) {
      console.error(err);
      setStatus(`Connection failed: ${err.message}`);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!contract) return setStatus("Connect your wallet first.");
    try {
      setStatus("Sending transaction...");
      const tx = await contract.addStudent(name, course, email);
      await tx.wait();
      setStatus(`Student added! Tx: ${tx.hash}`);
      setName("");
      setCourse("");
      setEmail("");
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${err.reason || err.message}`);
    }
  };

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!contract) return setStatus("Connect your wallet first.");
    try {
      setStatus("Sending transaction...");
      const tx = await contract.requestRecommendation(requestId);
      await tx.wait();
      setStatus(`Recommendation requested for student #${requestId}. Tx: ${tx.hash}`);
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${err.reason || err.message}`);
    }
  };

  const handleApprove = async (e) => {
    e.preventDefault();
    if (!contract) return setStatus("Connect your wallet first.");
    try {
      setStatus("Sending transaction...");
      const tx = await contract.approveRecommendation(approveId);
      await tx.wait();
      setStatus(`Recommendation approved for student #${approveId}. Tx: ${tx.hash}`);
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${err.reason || err.message}`);
    }
  };

  const handleView = async (e) => {
    e.preventDefault();
    if (!contract) return setStatus("Connect your wallet first.");
    try {
      const result = await contract.getStudent(viewId);
      setStudentInfo({
        name: result[0],
        course: result[1],
        email: result[2],
        status: STATUS_LABELS[Number(result[3])],
      });
      setStatus("");
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${err.reason || err.message}`);
      setStudentInfo(null);
    }
  };

  return (
    <div className="container">
      <h1>🎓 Letter of Recommendation DApp</h1>

      {!account ? (
        <button onClick={connectWallet}>Connect MetaMask</button>
      ) : (
        <p className="account">Connected as: {account}</p>
      )}

      {status && <p className="status">{status}</p>}

      <section className="card">
        <h2>Add Student</h2>
        <form onSubmit={handleAddStudent}>
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            placeholder="Course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            required
          />
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit">Add Student</button>
        </form>
      </section>

      <section className="card">
        <h2>Request Recommendation</h2>
        <form onSubmit={handleRequest}>
          <input
            placeholder="Student ID"
            value={requestId}
            onChange={(e) => setRequestId(e.target.value)}
            required
          />
          <button type="submit">Request</button>
        </form>
      </section>

      <section className="card">
        <h2>Approve Recommendation</h2>
        <form onSubmit={handleApprove}>
          <input
            placeholder="Student ID"
            value={approveId}
            onChange={(e) => setApproveId(e.target.value)}
            required
          />
          <button type="submit">Approve</button>
        </form>
      </section>

      <section className="card">
        <h2>View Student</h2>
        <form onSubmit={handleView}>
          <input
            placeholder="Student ID"
            value={viewId}
            onChange={(e) => setViewId(e.target.value)}
            required
          />
          <button type="submit">View</button>
        </form>

        {studentInfo && (
          <div className="student-info">
            <p><strong>Name:</strong> {studentInfo.name}</p>
            <p><strong>Course:</strong> {studentInfo.course}</p>
            <p><strong>Email:</strong> {studentInfo.email}</p>
            <p><strong>Status:</strong> {studentInfo.status}</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
