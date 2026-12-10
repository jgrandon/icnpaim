import React from 'react'
import {
    Typography,
    Card,
    CardContent,
    Box,
    useMediaQuery
} from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'

const useStyles = makeStyles(() => ({
    udlaCard: {
        background: 'black',
        color: 'white',
        borderRadius: '0px'
    },
    content: {
        paddingBottom: '10px',
        padding: '20px 40px !important'
    },
    text: {
        fontSize: '1.5rem !important'
    },
    udlaLogo: {
        width: '150px'
    }
}))

export default function UdlaBanner() {
    const classes = useStyles()
    const isMobile = useMediaQuery('(max-width:800px)')

    return (
        <Card className={classes.udlaCard} elevation={4}>
            <CardContent className={classes.content}>
                <Box
                    display='flex'
                    alignItems='center'
                    justifyContent='space-between'
                    flexDirection={isMobile ? 'column-reverse' : 'unset'}
                    gap={isMobile ? '5px' : 'unset'}
                >
                    <Box textAlign={isMobile ? 'center' : 'unset'}>
                        <Typography 
                            className={classes.text}
                            variant='h4' component='h4'
                        >
                        Rutas Interactivas Aprendizaje (RIA)
                        </Typography>
                    </Box>
                    <Box display='flex' alignItems='center' style={{ gap: 16 }}>
                        <img 
                            className={classes.udlaLogo}
                            src='https://udla.cl/wp-content/uploads/2025/09/logo-udla-blanco.png' />
                    </Box>
                </Box>
            </CardContent>
        </Card>
    )
}