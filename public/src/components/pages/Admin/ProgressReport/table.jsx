import React, { useState, useEffect, useMemo } from 'react'
import { makeStyles, withStyles } from '@material-ui/core/styles'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  TextField,
  InputAdornment,
  Paper,
  Typography,
  LinearProgress,
  Tooltip,
  Box,
} from '@material-ui/core'
import CloseIcon from '@material-ui/icons/Close'
import SearchIcon from '@material-ui/icons/Search'

// Custom colored LinearProgress using MUI v4 withStyles
const BorderLinearProgress = withStyles((theme) => ({
  root: {
    height: 10,
    borderRadius: 5,
  },
  colorPrimary: {
    backgroundColor:
      theme.palette.grey[theme.palette.type === 'light' ? 200 : 700],
  },
  bar: {
    borderRadius: 5,
    backgroundColor: (props) =>
      props.value >= 100 ? '#4caf50' : theme.palette.primary.main,
  },
}))(LinearProgress);

// Sort label legible sobre el fondo naranjo del encabezado
const HeaderSortLabel = withStyles({
    root: {
        color: 'inherit',
        '&:hover': { color: 'inherit', opacity: 0.85 },
        '&$active': { color: 'inherit' },
    },
    active: {},
    icon: {
        color: 'inherit !important',
    },
})(TableSortLabel);

const useStyles = makeStyles((theme) => ({
    toolbar: {
        padding: theme.spacing(1, 2),
    },
    container: {
        maxHeight: 600,
        overflowY: 'auto'
    },
    table: {
        minWidth: 650,
        tableLayout: 'fixed'
    },
    headerCell: {
        backgroundColor: '#ec622b',//theme.palette.primary.main,
        overflowWrap: 'break-word',
        color: theme.palette.common.white,
        fontWeight: 'bold',
        borderLeft: '1px white solid',
        borderRight: '1px white solid'
    },
    studentCell: {
        fontWeight: 600,
        position: 'sticky',
        left: 0,
        backgroundColor: theme.palette.background.paper,
        zIndex: 1,
    },
    progressCell: {
        borderLeft: '1px solid #c4c4c4',
        borderRight: '1px solid #c4c4c4'
    },
    progressContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing(1),
    },
    percentText: {
        minWidth: 35,
        fontSize: '0.85rem',
    },
    noStudents: {
        fontSize: '0.85rem',
        padding: '20px'
    }
}));

const STUDENT_COLUMN = 'student'

// Ignora mayúsculas y tildes al buscar/ordenar nombres
const normalize = (text) => (text ?? '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

// Unidades sin evaluación (total == 0) quedan siempre por debajo de 0%
const getUnitValue = (row, unitIndex) => {
    const p = row.progress?.[unitIndex]
    if (!p || p.total == 0) return -1
    return p.percentage ?? 0
}

const compareRows = (a, b, orderBy) => {
    if (orderBy === STUDENT_COLUMN) {
        return normalize(a.student.name).localeCompare(normalize(b.student.name))
    }
    return getUnitValue(a, orderBy) - getUnitValue(b, orderBy)
}

export default function StudentProgressTable(props) {
    const classes = useStyles();
    const [search, setSearch] = useState('')
    const [order, setOrder] = useState('asc')
    const [orderBy, setOrderBy] = useState(STUDENT_COLUMN)
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)

    // Volver a la primera página cuando cambia la sección seleccionada
    useEffect(() => {
        setPage(0)
    }, [props.students])

    const visibleStudents = useMemo(() => {
        const term = normalize(search.trim())
        const filtered = term
            ? props.students.filter(s => normalize(s.student.name).includes(term))
            : props.students
        const direction = order === 'asc' ? 1 : -1
        return [...filtered].sort((a, b) => direction * compareRows(a, b, orderBy))
    }, [props.students, search, order, orderBy])

    const pageStudents = visibleStudents.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

    const handleSort = (column) => {
        const isAsc = orderBy === column && order === 'asc'
        setOrder(isAsc ? 'desc' : 'asc')
        setOrderBy(column)
    }

    const handleSearchChange = (e) => {
        setSearch(e.target.value)
        setPage(0)
    }

    const handleChangeRowsPerPage = (e) => {
        setRowsPerPage(parseInt(e.target.value, 10))
        setPage(0)
    }

    return (
        <Paper elevation={3}>
            <Box className={classes.toolbar}>
                <TextField
                    value={search}
                    onChange={handleSearchChange}
                    placeholder='Buscar estudiante...'
                    size='small'
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>
            <TableContainer className={classes.container}>
                <Table className={classes.table} stickyHeader aria-label="student progress table">
                    <TableHead>
                        <TableRow>
                            <TableCell
                                className={classes.headerCell}
                                sortDirection={orderBy === STUDENT_COLUMN ? order : false}
                            >
                                <HeaderSortLabel
                                    active={orderBy === STUDENT_COLUMN}
                                    direction={orderBy === STUDENT_COLUMN ? order : 'asc'}
                                    onClick={() => handleSort(STUDENT_COLUMN)}
                                >
                                    Estudiante
                                </HeaderSortLabel>
                            </TableCell>
                            {props.units.map((u, idx) => (
                                <TableCell
                                    key={u.id ?? idx}
                                    align="center"
                                    className={classes.headerCell}
                                    sortDirection={orderBy === idx ? order : false}
                                >
                                    <Tooltip title={u.name} arrow placement="top">
                                        <HeaderSortLabel
                                            active={orderBy === idx}
                                            direction={orderBy === idx ? order : 'asc'}
                                            onClick={() => handleSort(idx)}
                                        >
                                            {`Unidad ${(u.position)}`}
                                        </HeaderSortLabel>
                                    </Tooltip>
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {pageStudents.map((row, rowIdx) => (
                        <TableRow key={row.student.bbId ?? rowIdx} hover>
                            <TableCell component="th" scope="row" className={classes.studentCell}>
                            {row.student.name}
                            </TableCell>

                            {row.progress.map((p, idx) => {
                            const percentage = p.percentage ?? 0;
                            const tooltipText = p.total == 0
                                ? 'Sin evaluacion' 
                                : `${p.value} de ${p.total} Actividades Completadas`
                            return (
                                <TableCell key={idx} align="center" className={classes.progressCell}>
                                    <Tooltip title={tooltipText} arrow placement="top">
                                            { p.total == 0
                                            ? <div><CloseIcon/></div>
                                            : <Box className={classes.progressContainer}>
                                                <Box width="100%">
                                                    <BorderLinearProgress
                                                    variant="determinate"
                                                    value={percentage}
                                                    />
                                                </Box>
                                                <Typography
                                                    variant="body2"
                                                    color="textSecondary"
                                                    className={classes.percentText}
                                                >
                                                    {`${percentage}%`}
                                                </Typography>
                                            </Box> }
                                    </Tooltip>
                                </TableCell>
                            );
                            })}
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            { visibleStudents.length == 0
                ? <Typography
                    variant="body2"
                    color="textSecondary"
                    className={classes.noStudents}
                > Sin estudiantes </Typography>
                : null}
            <TablePagination
                component="div"
                rowsPerPageOptions={[10, 25, 50, 100]}
                count={visibleStudents.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                onRowsPerPageChange={handleChangeRowsPerPage}
                labelRowsPerPage="Filas por página:"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
            />
        </Paper>
    );
}
