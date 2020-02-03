import React, { useState, useContext, useRef } from 'react'
import { DatePicker } from 'material-ui-pickers'
import { MuiPickersContext } from 'material-ui-pickers'

function DateRangePicker({
                             value,
                             onChange,
                             labelFunc,
                             format,
                             emptyLabel,
                             autoOk,
                             onClose,
                             ...props
                         }) {
    const [begin, setBegin] = useState(value[0])
    const [end, setEnd] = useState(value[1])
    const [hover, setHover] = useState(null)
    const picker = useRef()
    const utils = useContext(MuiPickersContext)

    const min = Math.min(begin, end || hover)
    const max = Math.max(begin, end || hover)

    function renderDay(day, selectedDate, dayInCurrentMonth, dayComponent) {
        const style = {
            margin: 0,
            width: '40px'
        }

        if (day >= min && day <= max) {
            style.backgroundColor = '#3f51b5'
            style.color = 'white'
        }

        if (utils.isSameDay(day, min)) style.borderRadius = '50% 0 0 50%'
        else if (utils.isSameDay(day, max)) style.borderRadius = '0 50% 50% 0'
        else style.borderRadius = '0'

        return React.cloneElement(dayComponent, {
            onClick: e => {
                e.stopPropagation()
                if (!begin) setBegin(day)
                else if (!end) {
                    setEnd(day)
                    if (autoOk) {
                        onChange([begin, end].sort())
                        picker.current.close()
                    }
                } else {
                    setBegin(day)
                    setEnd(null)
                }
            },
            onMouseEnter: e => setHover(day),
            style
        })
    }

    const formatDate = date => utils.format(date, format || utils.dateFormat)

    return (
        <DatePicker
            {...props}
            value={null}
            renderDay={renderDay}
            onClose={() => {
                onChange([begin, end].sort())
                onClose()
            }}
            onChange={() => {}}
            ref={picker}
            labelFunc={(date, invalid) =>
                labelFunc
                    ? labelFunc([begin, end].sort(), invalid)
                    : begin && end
                    ? `${formatDate(begin)} - ${formatDate(end)}`
                    : emptyLabel
            }
        />
    )
}

function DateMultiPicker({
                             value,
                             onChange,
                             labelFunc,
                             format,
                             emptyLabel,
                             onClose,
                             ...props
                         }) {
    const [dates, setDates] = useState(value)
    const utils = useContext(MuiPickersContext)

    function renderDay(day, selectedDate, dayInCurrentMonth, dayComponent) {
        return React.cloneElement(dayComponent, {
            onClick: e => {
                e.stopPropagation()
                const i = dates.findIndex(d => utils.isSameDay(d, day))
                if (i >= 0) {
                    const nextDates = [...dates]
                    nextDates.splice(i, 1)
                    setDates(nextDates)
                } else {
                    setDates([...dates, day])
                }
            },
            style: dates.find(d => utils.isSameDay(d, day))
                ? {
                    backgroundColor: '#3f51b5',
                    color: 'white'
                }
                : {}
        })
    }

    const formatDate = date => utils.format(date, format || utils.dateFormat)

    return (
        <DatePicker
            {...props}
            value={dates[0]}
            renderDay={renderDay}
            onClose={() => {
                onChange(dates)
                onClose()
            }}
            onChange={() => {}}
            labelFunc={(date, invalid) =>
                labelFunc
                    ? labelFunc(dates, invalid)
                    : dates.length > 0
                    ? dates.map(formatDate).join(', ')
                    : emptyLabel
            }
        />
    )
}

export default DateRangePicker
