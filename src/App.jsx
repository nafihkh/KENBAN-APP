import { useState } from 'react';
import { useEffect } from "react";

import './App.css'
export default function App() {

  const [columns, setColumns] = useState(() => {
  const saved = localStorage.getItem("kanban-data");
  return saved
    ? JSON.parse(saved)
    : {
        todo: {
          name: "To Do",
          items: [],
        },
        inProgress: {
          name: "In Progress",
          items: [],
        },
        done: {
          name: "Done",
          items: [],
        },
      };
});

  const [newTask, setNewTask] = useState("");
  const [activeColumns, setActiveColumn] = useState("todo");
  const [draggedItem, setDraggedItem] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
  localStorage.setItem("kanban-data", JSON.stringify(columns));
}, [columns]);

  const addNewTask = () => {
    if(newTask.trim() === "") return alert("Please Enter any Task");

    const updatedColums = {...columns};
    updatedColums[activeColumns].items.push({
      id: Date.now().toString(),
      content: newTask,
    });

    setColumns(updatedColums);
    setNewTask("");
  };

  const saveEdit = (columnId, taskId) => {
  const updated = { ...columns };
  const taskIndex = updated[columnId].items.findIndex((t) => t.id === taskId);

  updated[columnId].items[taskIndex].content = editText;

  setColumns(updated);
  setEditingTaskId(null);
  setEditText("");
};

  const removeTask = (columnId, taskId) => {
     const updatedColums = {...columns};

     updatedColums[columnId].items = updatedColums[columnId].items.filter((item)=> item.id !== taskId);

     setColumns(updatedColums);
  }
  const handleDragStart = (columnId, item) => {
    setDraggedItem({columnId,item})
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  }

  const handleDrop = (e, columnId) => {
    e.preventDefault();
    if(!draggedItem) return;

    const {columnId: sourceColumnId, item} = draggedItem;

    if(sourceColumnId === columnId) return;

    const updatedColums = {...columns};

    updatedColums[sourceColumnId].items = updatedColums[sourceColumnId].items.filter((i) => i.id != item.id );

    updatedColums[columnId].items.push(item);

    setColumns(updatedColums);
    setDraggedItem(null);
  }

  const columnStyles = {
    todo:{
      roundBox:"todo-box",
      count:"todo-count",
      icon:"bi-clipboard"

    },
     inProgress:{
      roundBox:"inprogress-box",
      count:"inprogress-count",
      icon:"bi-clock"
    },
     done:{
      roundBox:"done-box",
      count:"done-count",
      icon:"bi-check2"

    }
  }


  return(
   <>
      <header className='header'>
            <h1 className="h1">Kanban Board</h1>
            <div className='content-box'>
                <div className='container'>
                    <input id='taskValue' type="text" value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addNewTask()} placeholder="Enter task title and press....." />
                    <select name="" value={activeColumns} onChange={(e) => setActiveColumn(e.target.value)} className='statusBox' id="">
                        {Object.keys(columns).map((columnId)=> (
                          <option value={columnId} key={columnId}>{columns[columnId].name}</option>
                        ))}
                    </select>
                    <button onClick={addNewTask} className='addtask'>Add</button>
                </div>
            </div>
        </header>

        <div className='containerbox'>
          {Object.keys(columns).map((columnId) => (
            <div className='card' key={columnId} onDragOver={(e)=> handleDragOver(e, columnId)} onDrop={(e)=> handleDrop(e, columnId)}>
                  <div className='card-head'>
                    <h6 className='title'><span className={`round-box ${columnStyles[columnId].roundBox}`}></span>{columns[columnId].name}</h6>
                    <span className={`count-view ${columnStyles[columnId].count}`}>{columns[columnId].items.length}</span>
                  </div>
                  <div className="card-body">
                    {columns[columnId].items.length === 0 ? (
                      <div className="empty">
                        <div className='icon-container'>
                          <i class={`bi ${columnStyles[columnId].icon} icon`}></i>
                        </div>

                          <p className='para'>No tasks yet. Add your first task to get started!</p>
                      </div>
                    ) : ( 
                      columns[columnId].items.map((item) => (
                      <div
                        className='item'
                        key={item.id}
                        draggable
                        onDragStart={() => handleDragStart(columnId, item)}
                      >
                        {editingTaskId === item.id ? (
                          <input
                            type="text"
                            className="edit-input"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                             onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  saveEdit(columnId, item.id);
                                }
                              }}
                          />
                        ) : (
                          <span className='text'>{item.content}</span>
                        )}

                        <div className='button-container'>
                          {editingTaskId === item.id ? (
                            <button onClick={() => saveEdit(columnId, item.id)}>
                              <i className="ri-check-line icon1"></i>
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingTaskId(item.id);
                                setEditText(item.content);
                              }}
                            >
                              <i className="ri-edit-line icon1"></i>
                            </button>
                          )}

                          <button onClick={() => removeTask(columnId, item.id)}>
                            <i className="ri-delete-bin-line icon1"></i>
                          </button>
                        </div>
                      </div>
                    ))

                    ) }
                  </div>
              </div>

          ))}
              
              
        </div>
    </>
    );
}
