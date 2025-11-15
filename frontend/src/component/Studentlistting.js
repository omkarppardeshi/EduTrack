import React, { useEffect, useState } from 'react';
import API from '../api';
import Swal from 'sweetalert2';
import {
    Row, Col, ListGroup, ListGroupItem, Button, Badge,
    Modal, ModalHeader, ModalBody
} from 'reactstrap';
import { FaEdit, FaEye, FaPlus } from "react-icons/fa";
import { IoIosSend } from "react-icons/io";
import { MdDelete } from "react-icons/md";
import StudentForm from './StudentForm';
import StudentDetails from './StudentDetails';

export default function StudentList() {
    const [students, setStudents] = useState([]);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [limit, setLimit] = useState(5);
    const [total, setTotal] = useState(0);

    // modal state
    const [addModal, setAddModal] = useState(false);
    const [viewModal, setViewModal] = useState(false);
    const [editModal, setEditModal] = useState(false);

    // currently selected student
    const [selectedId, setSelectedId] = useState(null);
    const [editing, setEditing] = useState(null);

    const fetchStudents = async () => {
        try {
            const res = await API.get(`/students?page=${page}&limit=${limit}&search=${search}`);
            setStudents(res.data.data);
            setTotal(res.data.total);
        } catch (err) {
            Swal.fire('Error', err?.response?.data?.error || err.message, 'error');
        }
    };

    useEffect(() => {
        fetchStudents();
    }, [page, limit, search]);

    const handleDelete = async (id) => {
        const confirm = await Swal.fire({
            title: 'Delete?',
            showCancelButton: true,
            confirmButtonText: 'Yes'
        });
        if (!confirm.isConfirmed) return;

        await API.delete(`/students/${id}`);
        Swal.fire('Deleted', 'Student deleted', 'success');
        fetchStudents();
    };

    // open view modal
    const openView = (id) => {
        setSelectedId(id);
        setViewModal(true);
    };

    // open edit modal
    const openEdit = (student) => {
        setEditing(student);
        setEditModal(true);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "";

        const d = new Date(dateString);

        return d.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const isUpdated = (created, updated) => {
        if (!created || !updated) return false;
        return new Date(created).getTime() !== new Date(updated).getTime();
    };

    const sendMarksEmail = async (student) => {
        try {
            await API.post(`/students/${student.id}/send-marks-email`);
            Swal.fire("Email Sent", "Marks email has been sent!", "success");
        } catch (err) {
            Swal.fire("Error", err?.response?.data?.error || err.message, "error");
        }
    };


    return (
        <>
            <Row className="mb-3 align-items-center">
                <Col md="8">
                    <h2 className="mb-0">EduTrack — Student Management</h2>
                </Col>

                <Col md="4" className="text-end">
                    <Button color="primary" onClick={() => setAddModal(true)}>
                        <FaPlus /> Add Student
                    </Button>
                </Col>
            </Row>
            <Row className="mb-3">
                <Col md="4">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1); // Reset to page 1 after search
                        }}
                    />
                </Col>
            </Row>


            <Row>

                <Col md="12">
                    <ListGroup>
                        {students.length === 0 ? (
                            <ListGroupItem className="text-center text-muted">
                                No students found
                            </ListGroupItem>
                        ) : (
                            students.map((s) => (
                                <ListGroupItem
                                    key={s.id}
                                    className="d-flex justify-content-between align-items-center"
                                >
                                    <div>
                                        <strong>{s.name}</strong>
                                        <br />
                                        <small>{s.email}</small>
                                        <br />

                                        {isUpdated(s.created_at, s.updated_at) && (
                                            <small className="text-muted">
                                                Updated: {formatDate(s.updated_at)}
                                            </small>
                                        )}
                                    </div>

                                    <div>
                                        <Button
                                            color="success"
                                            size='sm'
                                            className="me-2"
                                            onClick={() => sendMarksEmail(s)}
                                        >
                                            <IoIosSend />
                                        </Button>
                                        <Button
                                            size="sm"
                                            color="info"
                                            className="me-2"
                                            onClick={() => openView(s.id)}
                                        >
                                            <FaEye />
                                        </Button>

                                        <Button
                                            size="sm"
                                            color="secondary"
                                            className="me-2"
                                            onClick={() => openEdit(s)}
                                        >
                                            <FaEdit />
                                        </Button>

                                        <Button
                                            size="sm"
                                            color="danger"
                                            onClick={() => handleDelete(s.id)}
                                        >
                                            <MdDelete />
                                        </Button>
                                    </div>
                                </ListGroupItem>
                            ))
                        )}
                    </ListGroup>


                    {/* Pagination controls */}
                    <div className="d-flex justify-content-between align-items-center mt-3">

                        {/* Prev Button */}
                        <Button
                            color="primary"
                            outline
                            disabled={page <= 1}
                            onClick={() => setPage(page - 1)}
                        >
                            Prev
                        </Button>

                        {/* Middle Controls */}
                        <div className="d-flex align-items-center gap-3">

                            {/* Showing Page Info */}
                            <Badge color="primary" pill>
                                Page {page} / {Math.max(1, Math.ceil(total / limit))}
                            </Badge>

                            {/* Limit Dropdown */}
                            <div className="d-flex align-items-center">
                                <span className="me-2">Show:</span>

                                <select
                                    className="form-select form-select-sm"
                                    style={{ width: "80px" }}
                                    value={limit}
                                    onChange={(e) => {
                                        setLimit(Number(e.target.value));
                                        setPage(1);   // reset to first page after changing limit
                                    }}
                                >
                                    <option value="5">5</option>
                                    <option value="10">10</option>
                                    <option value="20">20</option>
                                    <option value="50">50</option>
                                    <option value="100">100</option>
                                </select>
                            </div>

                        </div>

                        {/* Next Button */}
                        <Button
                            color="primary"
                            outline
                            disabled={page >= Math.ceil(total / limit)}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                        </Button>

                    </div>

                </Col>
            </Row >

            {/* ADD MODAL */}
            < Modal isOpen={addModal} toggle={() => setAddModal(false)
            } size="lg" >
                <ModalHeader toggle={() => setAddModal(false)}>
                    Add Student
                </ModalHeader>
                <ModalBody>
                    <StudentForm
                        onSaved={() => {
                            fetchStudents();
                            setAddModal(false);
                        }}
                    />
                </ModalBody>
            </Modal >

            {/* =============== VIEW MODAL =============== */}
            < Modal isOpen={viewModal} toggle={() => setViewModal(false)} size="lg" >
                <ModalHeader toggle={() => setViewModal(false)}>
                    Student Details
                </ModalHeader>
                <ModalBody>
                    {selectedId && (
                        <StudentDetails
                            id={selectedId}
                            onClose={() => setViewModal(false)}
                            onUpdate={() => {
                                fetchStudents();
                                setViewModal(false);
                            }}
                        />
                    )}
                </ModalBody>
            </Modal >

            {/* =============== EDIT MODAL =============== */}
            < Modal isOpen={editModal} toggle={() => setEditModal(false)} size="lg" >
                <ModalHeader toggle={() => setEditModal(false)}>
                    Edit Student
                </ModalHeader>
                <ModalBody>
                    {editing && (
                        <StudentForm
                            editing={editing}
                            onSaved={() => {
                                fetchStudents();
                                setEditModal(false);
                                setEditing(null);
                            }}
                        />
                    )}
                </ModalBody>
            </Modal >
        </>
    );
}
