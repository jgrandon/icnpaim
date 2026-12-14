import React from 'react'
import Typography from '@material-ui/core/Typography'
import { Link } from 'react-router-dom'
import useMediaQuery from '@material-ui/core/useMediaQuery'
import { ProgressIndicator } from './progressIndicator'
import { CardContent } from './content'
import { CardHeader } from './header'
import { _OK_GREEN, _INACTIVE_GRAY } from './colors'
import { forwardRef } from 'react'

const getCurrentCard = (unit) => {
	const iCards = unit.studentLearningRoute.length
	let currentFounded = false
	let currentIndex = 0

	// iterates until it finds the last completed card
	for (let i = 0; i < iCards; i++) {
		if (unit.studentLearningRoute[i].completed && !currentFounded) {
			currentIndex = i +1
		} else {
			currentFounded = true
		}
	}
	return unit.studentLearningRoute[currentIndex /*+1 */ ]
}

const ContentCard = forwardRef(function (props, ref) {
	const { 
		card = {},
		onClick = () => {},
		unit
	} = props
	const isMobile = useMediaQuery('(max-width:800px)')
	const { order, completed } = card
	const nextCard = unit.studentLearningRoute[order + 1]
	const prevCard = unit.studentLearningRoute[order - 1]
	const isCurrentCard = getCurrentCard(unit)?.id == card.id
	const { freeProgress: isFreeProgressEnabled } = unit
	const isLocked = !isFreeProgressEnabled && !completed && !isCurrentCard
	const color = unit.color || _INACTIVE_GRAY
	const cardColor = completed
		? _OK_GREEN 
		: ( isFreeProgressEnabled || isCurrentCard ? color : _INACTIVE_GRAY )
	const protocolRegex = /^https?:\/\//i
	const url = protocolRegex.test(card.url) 
		? card.url
		: 'http://' + card.url

	const handleClick  = (e) => {
		if (isLocked) e.preventDefault()
		else onClick(e)
	}

	return (
		<div
			ref={ref}
			data-id={card.id}
			data-color={cardColor}
			data-default-shadow-color="rgba(0, 0, 0, 0.15)"
			style={{
				display: 'grid',
				gap: '5px',
				gridTemplateColumns: '6fr 1fr 6fr',
				gridTemplateRows: '1fr',
				alignItems: 'center',
				justifyItems: 'center',
			}}
		>
			{/* ghost div only for correct display */}
			<div style={{
				gridColumn: isMobile ? 3 : order%2==0 ? 3 : 1
			}}/>

			<ProgressIndicator
				isActive={completed}
				index={order}
				next={nextCard}
				prev={prevCard}
				color={color}
			/>

			<Link
				to={{ pathname: url }}
				onClick={(e) => handleClick(e)}
				target="_blank"
				style={{
					cursor: isLocked ? 'not-allowed' : 'pointer',
					border: `2px solid ${cardColor}`,
					display: 'grid',
					gridColumn: isMobile ? 2 : (order%2==0 ? 1 : 3),
					gridRowStart: 1,
					height: '12rem',
					width: '18rem',
					padding: '1.5rem',
					borderRadius: '1rem',
					textDecoration: 'none',
					color: 'black',
					boxShadow: 'rgba(0, 0, 0, 0.15) 1px 2px 6px 3px',
					transition: 'box-shadow 2s',
					'&:hover': {
						trasnform : 'translate(2px, 2px) rotate(-2deg) skewX(0deg) skewY(0deg) scaleY(1.05) scaleX(1.05)'
					}
				}}
			>
				<CardHeader card={card} color={cardColor} />
				<CardContent card={card} color={color} />
				<Typography
					variant="body2"
					style={{
						fontSize: 12,
						color: 'gray',
						display: 'flex',
						justifyContent: 'flex-end',
						alignItems: 'flex-end'
					}}
				>
					{completed
						? 'Revisar >'
						: (isLocked ? 'Bloqueado X' : 'Comenzar >')}
				</Typography>
			</Link>
		</div>
	)
})

export default ContentCard